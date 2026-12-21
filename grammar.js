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
  name: "elzmessages",

  extras: () => [/[\s\f\uFEFF\u2060\u200B]|\r?\n/],

  externals: ($) => [$._NEWLINE, $._INDENT, $._DEDENT],

  rules: {
    source_file: ($) => repeat($._block),

    _block: ($) => choice($.comment, $.directive, $.message, $._blank_line),

    comment: ($) => seq("#", optional($._COMMENT_TEXT), $._NEWLINE),

    directive: ($) => seq("%", $.DIRECTIVE_NAME, repeat($.scalar), $._NEWLINE),

    message: ($) =>
      seq($.IDENTIFIER, optional($.condition), ":", $.message_body),

    _blank_line: ($) => alias($._NEWLINE, $.blank_line),

    message_body: ($) =>
      choice($.quoted_body, $.inline_body, $.block_body, $.flow_body),

    quoted_body: ($) => seq($.quoted_template, $._NEWLINE),

    inline_body: ($) =>
      seq(
        repeat(choice($.interpolation, $.ESCAPED_BRACES, $.U_MESSAGE_TEXT)),
        $._NEWLINE,
      ),

    block_body: ($) =>
      seq(/>|\|/, $._NEWLINE, $._INDENT, repeat($.inline_body), $._DEDENT),

    flow_body: ($) =>
      seq(
        $._NEWLINE,
        $._INDENT,
        choice(repeat($.subcondition), repeat($.inline_body)),
        $._DEDENT,
      ),

    subcondition: ($) => seq($.condition, ":", $.message_body),

    condition: ($) => seq("[", $.predicate, "]"),

    predicate: ($) =>
      choice($.or_predicate, $.and_predicate, $.primary_predicate),

    or_predicate: ($) => prec(PREC.OR, seq($.predicate, ",", $.and_predicate)),

    and_predicate: ($) => seq($.predicate, "and", $.primary_predicate),

    primary_predicate: ($) => choice($.comparison, $.property_check),

    comparison: ($) => seq(optional($.IDENTIFIER), /!?[=~]/, $.scalar),

    property_check: ($) =>
      seq(optional("!"), $.property_keyword, optional($.IDENTIFIER)),

    property_keyword: ($) => /zero|one|two|few|many|other|empty/,

    ESCAPED_BRACES: ($) => /\{\{|}}/,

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

    scalar_or_subtemplate: ($) => choice($.plain_scalar, $.quoted_template),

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

    scalar: ($) => choice($.plain_scalar, $.quoted_string),

    plain_scalar: ($) => choice($.INTEGER, $.IDENTIFIER),

    quoted_string: ($) =>
      seq('"', repeat(choice($.STRING_TEXT, $.ESCAPE_SEQUENCE)), '"'),

    _COMMENT_TEXT: () => /.+/,

    DIRECTIVE_NAME: () => /[A-Z]+/,

    INTEGER: () => /[0-9]+/,

    IDENTIFIER: () => /[_\p{XID_Start}][_\p{XID_Continue}]*/u,

    STRING_TEXT: () => /[^"\n\\]+/,

    ESCAPE_SEQUENCE: () => /\\[\n\\"trn]/,

    BAD_ESCAPE_SEQUENCE: () => /\\[^\n\\"trn]/,

    U_MESSAGE_TEXT: () => /[^{}\n]+/,

    Q_MESSAGE_TEXT: () => /[^{}\n\\"]+/,
  },
});
