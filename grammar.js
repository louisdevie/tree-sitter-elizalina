/**
 * @file Elizalina translation files
 * @author Louis Devie <contact@louisdevie.fr>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  OR: 1,
  AND: 2,
  PRIMARY: 3,
};

export default grammar({
  name: "elztm",

  extras: () => [/[\s\f\uFEFF\u2060\u200B]|\r?\n/],

  externals: ($) => [$._NEWLINE, $._INDENT, $._DEDENT],

  rules: {
    source_file: ($) => repeat($._block),

    _block: ($) => choice($.comment, $.directive, $.message, $._blank_line),

    comment: ($) => seq("#", optional($._COMMENT_TEXT), $._NEWLINE),

    directive: ($) => seq("%", $.DIRECTIVE_NAME, repeat($._scalar), $._NEWLINE),

    // Messages

    message: ($) =>
      seq(
        field("name", $.IDENTIFIER),
        field("condition", optional($._condition)),
        ":",
        field("body", $._message_body),
      ),

    _blank_line: ($) => alias($._NEWLINE, $.blank_line),

    _message_body: ($) =>
      choice($._quoted_body, $.inline_body, $.block_body, $.flow_body),

    _quoted_body: ($) => seq($.quoted_template, $._NEWLINE),

    inline_body: ($) =>
      seq(
        repeat(choice($.interpolation, $.ESCAPED_BRACES, $.UI_MESSAGE_TEXT)),
        $._NEWLINE,
      ),

    block_body: ($) =>
      seq(/>|\|/, $._NEWLINE, $._INDENT, repeat($.block_body_line), $._DEDENT),

    flow_body: ($) =>
      seq(
        $._NEWLINE,
        $._INDENT,
        choice(repeat($.subcondition), repeat($.block_body_line)),
        $._DEDENT,
      ),

    block_body_line: ($) =>
      seq(
        repeat(choice($.interpolation, $.ESCAPED_BRACES, $.UB_MESSAGE_TEXT)),
        $._NEWLINE,
      ),

    subcondition: ($) => seq($._condition, ":", $._message_body),

    _condition: ($) => seq("[", $._predicate, "]"),

    // Predicates

    _predicate: ($) =>
      choice($.or_predicate, $.and_predicate, $._primary_predicate),

    or_predicate: ($) => prec(PREC.OR, seq($._predicate, ",", $.and_predicate)),

    and_predicate: ($) => seq($._predicate, "and", $._primary_predicate),

    _primary_predicate: ($) => choice($.comparison, $.property_check),

    comparison: ($) =>
      seq(
        field("operand", optional($.IDENTIFIER)),
        field("operator", /!?[=~]/),
        field("value", $._scalar),
      ),

    property_check: ($) =>
      seq(
        optional(field("negation", "!")),
        $.PROPERTY_KEYWORD,
        optional($.IDENTIFIER),
      ),

    // Text interpolation

    interpolation: ($) =>
      seq(
        "{",
        choice(
          $.reference,
          seq(optional($.IDENTIFIER), optional($.format_function)),
        ),
        "}",
      ),

    reference: ($) => seq("*", $.IDENTIFIER),

    format_function: ($) =>
      seq(
        optional(seq(":", $.IDENTIFIER)),
        ":",
        $.IDENTIFIER,
        repeat($.format_option),
      ),

    format_option: ($) => seq($.IDENTIFIER, "(", $.scalar_or_subtemplate, ")"),

    scalar_or_subtemplate: ($) => choice($._plain_scalar, $.quoted_template),

    quoted_template: ($) =>
      seq(
        '"',
        repeat(
          choice(
            $.interpolation,
            $.ESCAPED_BRACES,
            $.Q_MESSAGE_TEXT,
            $.ESCAPE_SEQUENCE,
          ),
        ),
        '"',
      ),

    // Scalar values

    _scalar: ($) => choice($._plain_scalar, $.quoted_string),

    _plain_scalar: ($) => choice($.INTEGER, $.IDENTIFIER),

    quoted_string: ($) =>
      seq('"', repeat(choice($.STRING_TEXT, $.ESCAPE_SEQUENCE)), '"'),

    // Words

    PROPERTY_KEYWORD: () => /zero|one|two|few|many|other|empty/,

    DIRECTIVE_NAME: () => /[A-Z]+/,

    IDENTIFIER: () => /[_\p{XID_Start}][_\p{XID_Continue}]*/u,

    // Integers

    INTEGER: () => /[0-9]+/,

    // String and template contents

    _COMMENT_TEXT: () => /.+/,

    STRING_TEXT: () => /[^"\n\\]+/,

    // Quoted: like STRING_TEXT, but also exclude curly braces
    Q_MESSAGE_TEXT: () => /[^{}\n\\"]+/,

    // Unquoted Inline: cannot start with double quotes
    UI_MESSAGE_TEXT: () => /[^{}\s\f\uFEFF\u2060\u200B"][^{}\n]*/,

    // Unquoted Block: cannot start with a square bracket
    UB_MESSAGE_TEXT: () => /[^{}\s\f\uFEFF\u2060\u200B\[][^{}\n]*/,

    ESCAPE_SEQUENCE: () => /\\[\n\\"trn]/,

    BAD_ESCAPE_SEQUENCE: () => /\\[^\n\\"trn]/,

    ESCAPED_BRACES: () => /\{\{|}}/,
  },
});
