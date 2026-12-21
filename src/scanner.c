#include "tree_sitter/alloc.h"
#include "tree_sitter/parser.h"
#include <stdio.h>

#define TS_ADVANCE lexer->advance(lexer, false)

#define TS_SKIP lexer->advance(lexer, true)

#define TS_EOF lexer->eof(lexer)

#define DEBUG

enum TokenType { NEWLINE, INDENT, DEDENT };

struct Scanner {};

void *tree_sitter_elzmessages_external_scanner_create() {
  return ts_malloc(sizeof(struct Scanner));
}

void tree_sitter_elzmessages_external_scanner_destroy(void *payload) {
  ts_free(payload);
}

unsigned tree_sitter_elzmessages_external_scanner_serialize(void *payload,
                                                            char *buffer) {
  return 0;
}

void tree_sitter_elzmessages_external_scanner_deserialize(void *payload,
                                                          const char *buffer,
                                                          unsigned length) {}

bool tree_sitter_elzmessages_external_scanner_scan(void *payload,
                                                   TSLexer *lexer,
                                                   const bool *valid_symbols) {

#ifdef DEBUG
  printf("%d %c %d", lexer->lookahead, lexer->lookahead,
         lexer->get_column(lexer));
  if (valid_symbols[INDENT])
    printf(" +INDENT");
  if (valid_symbols[DEDENT])
    printf(" +DEDENT");
  if (valid_symbols[NEWLINE])
    printf(" +NEWLINE");
  printf("\n");
#endif

  bool from_sol = lexer->get_column(lexer) == 0;
  bool indented = false;
  while (lexer->lookahead == ' ' && !TS_EOF) {
    if (from_sol) {
      TS_ADVANCE;
      indented = true;
    } else {
      TS_SKIP;
    };
  }

  if (valid_symbols[NEWLINE]) {
    if (TS_EOF && indented) {
      lexer->result_symbol = NEWLINE;
#ifdef DEBUG
      printf("<<< NEWLINE\n");
#endif
      return true;
    } else if (lexer->lookahead == '\n') {
      TS_ADVANCE;
      lexer->result_symbol = NEWLINE;
#ifdef DEBUG
      printf("<<< NEWLINE\n");
#endif
      return true;
    }
  }

  if (indented && valid_symbols[INDENT]) {
    lexer->result_symbol = INDENT;
#ifdef DEBUG
    printf("<<< INDENT\n");
#endif
    return true;
  }

#ifdef DEBUG
  printf("NOK return false\n");
#endif
  return false;
}
