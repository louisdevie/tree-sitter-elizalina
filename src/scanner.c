#include "tree_sitter/alloc.h"
#include "tree_sitter/array.h"
#include "tree_sitter/parser.h"
#include <stdint.h>
#include <stdio.h>

#define DEBUG

enum TokenType { NEWLINE, INDENT, DEDENT };

// BEGIN SECTION taken from the tree-sitter-python project
// https://github.com/tree-sitter/tree-sitter-python/blob/master/src/scanner.c
// Copyright (c) 2016 Max Brunsfeld
// SPDX-License-Identifier: MIT
typedef struct {
    Array(uint16_t) indents;
} Scanner;

void *tree_sitter_elzmessages_external_scanner_create()
{
    Scanner *scanner = ts_malloc(sizeof(Scanner));
    array_init(&scanner->indents);
    array_push(&scanner->indents, 0);
    return scanner;
}

void tree_sitter_elzmessages_external_scanner_destroy(
    void *payload)
{
    Scanner *scanner = (Scanner *)payload;
    array_delete(&scanner->indents);
    ts_free(scanner);
}

unsigned tree_sitter_elzmessages_external_scanner_serialize(
    void *payload, char *buffer)
{
    Scanner *scanner = (Scanner *)payload;

    size_t size = 0;

    for (uint32_t iter = 1; iter < scanner->indents.size &&
                            size < TREE_SITTER_SERIALIZATION_BUFFER_SIZE;
         ++iter) {
        uint16_t indent_value = *array_get(&scanner->indents, iter);
        buffer[size++] = (char)(indent_value & 0xFF);
        buffer[size++] = (char)((indent_value >> 8) & 0xFF);
    }

    return size;
}

void tree_sitter_elzmessages_external_scanner_deserialize(
    void *payload, const char *buffer, unsigned length)
{
    Scanner *scanner = (Scanner *)payload;

    array_delete(&scanner->indents);
    array_push(&scanner->indents, 0);

    size_t size = 0;

    for (; size + 1 < length; size += 2) {
        uint16_t indent_value = (unsigned char)buffer[size] |
                                ((unsigned char)buffer[size + 1] << 8);
        array_push(&scanner->indents, indent_value);
    }
}
// END SECTION

bool tree_sitter_elzmessages_external_scanner_scan(
    void *payload, TSLexer *lexer, const bool *valid_symbols)
{
    Scanner *scanner = (Scanner *)payload;

#ifdef DEBUG
    printf("%d %c %d", lexer->lookahead, lexer->lookahead,
           lexer->get_column(lexer));
    if (valid_symbols[NEWLINE])
        printf(" +NEWLINE");
    if (valid_symbols[INDENT])
        printf(" +INDENT");
    if (valid_symbols[DEDENT])
        printf(" +DEDENT");
    printf("\n");
#endif

    bool from_sol = lexer->get_column(lexer) == 0;
    uint16_t indent = 0;
    while (lexer->lookahead == ' ' && !lexer->eof(lexer)) {
        lexer->advance(lexer, true);
        if (from_sol) {
            indent++;
        }
    }

    if (valid_symbols[NEWLINE]) {
        if (lexer->eof(lexer) && indent > 0) {
            lexer->result_symbol = NEWLINE;
#ifdef DEBUG
            printf("<<< NEWLINE\n");
#endif
            return true;
        } else if (lexer->lookahead == '\n') {
            lexer->advance(lexer, false);
            lexer->result_symbol = NEWLINE;
#ifdef DEBUG
            printf("<<< NEWLINE\n");
#endif
            return true;
        }
    }

    if (valid_symbols[DEDENT] && scanner->indents.size > 1) {
        if (lexer->eof(lexer) ||
            (from_sol && indent < *array_back(&scanner->indents))) {
#ifdef DEBUG
            printf("%d || (%d && %d < %d)\n", lexer->eof(lexer), from_sol,
                   indent, *array_back(&scanner->indents));
#endif
            lexer->result_symbol = DEDENT;
            array_pop(&scanner->indents);
#ifdef DEBUG
            printf("<<< DEDENT\n");
            printf("indent stack :");
            for (int i = 0; i < scanner->indents.size; i++) {
                uint16_t indent_value = *array_get(&scanner->indents, i);
                printf(" %d", indent_value);
            }
            printf("<-\n");
#endif
            return true;
        }
    }

    if (indent > 0 && valid_symbols[INDENT]) {
        lexer->result_symbol = INDENT;
        array_push(&scanner->indents, lexer->get_column(lexer));
#ifdef DEBUG
        printf("<<< INDENT\n");
        printf("indent stack :");
        for (int i = 0; i < scanner->indents.size; i++) {
            uint16_t indent_value = *array_get(&scanner->indents, i);
            printf(" %d", indent_value);
        }
        printf("<-\n");
#endif
        return true;
    }

#ifdef DEBUG
    printf("<<< NOK\n");
#endif
    return false;
}
