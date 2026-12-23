# Syntax reference

## Grammar

```ebnf
source file = { block };

block = comment | directive | message | NEWLINE;

comment = "#", [ COMMENT TEXT ], NEWLINE;

directive = "%", DIRECTIVE NAME, { scalar }, NEWLINE;

message = IDENTIFIER, [ condition ], ":", message body;

message body = quoted body | inline body | block body | flow body;

quoted body = quoted template, NEWLINE;

inline body = { interpolation | escaped braces | U MESSAGE TEXT }, NEWLINE;

block body = ( ">" | "|" ), NEWLINE, INDENT, message lines, DEDENT;

flow body = NEWLINE, INDENT, ( condition list | message lines ), DEDENT;

condition list = { condition, ":", message body };

message lines = { inline body };

condition = "[", predicate, "]";

predicate = or predicate | and predicate | primary predicate;

or predicate = predicate,  ",", and predicate;

and predicate = predicate, "and", primary predicate;

primary predicate = comparison | property check;

comparison = [ IDENTIFIER ], ( "=" | "!=" | "~" | "!~" ), scalar;

property check = [ "!" ], property keyword, [ IDENTIFIER ];

property keyword = "zero" | "one" | "two" | "few" | "many" | "other" | "empty";

escaped braces = "{{" | "}}";

interpolation = "{", ( reference | parameter ), "}";

reference = "*", IDENTIFIER;

parameter = [ IDENTIFIER ], [ format function ];

format function = [ ":", IDENTIFIER ], ":", IDENTIFIER, { format option };

format option = IDENTIFIER, "(", scalar or subtemplate, ")";

scalar or subtemplate = plain scalar | quoted template;

quoted template = '"', { interpolation | escaped braces | Q MESSAGE TEXT | ESCAPE SEQUENCE }, '"';

scalar = plain scalar | quoted string;

plain scalar = INTEGER | IDENTIFIER;

quoted string = '"', { STRING TEXT | ESCAPE SEQUENCE }, '"';
```

## Tokens

- `NEWLINE` can be a single newline character (U+000A) or the end of the file.
  - if a newline character is followed by MORE spaces (U+0020) than there were at
    the start of the previous line, an `INDENT` token is emitted right after.
  - if it is followed by LESS spaces than there were at the start of the previous line,
    a `DEDENT` token is emitted right after.
  - if a line only contains spaces, no `INDENT` or `DEDENT` token is emitted,
    regardless of the number of spaces.
- `COMMENT TEXT` can be any sequence of characters EXCEPT newlines (U+000A).
- `DIRECTIVE NAME` can be any sequence of characters in the range `[A-Z]`.
- `INTEGER` can be any sequence of characters in the range `[0-9]`.
- `IDENTIFIER` must start with a character that has the XID_Start property,
  followed by zero or more characters that have the XID_Continue property.
- `STRING CONTENT` can be any sequence of characters EXCEPT newlines (U+000A),
  double quotes (U+0022), and backslashes (U+005C).
- `ESCAPE SEQUENCE` is a backslash (U+005C) followed by a double quote (U+0022)
  or a backslash (U+005C).
- `ESCAPE SEQUENCE` is a backslash (U+005C) followed by any character.
- `U MESSAGE TEXT` can be any sequence of characters EXCEPT newlines (U+000A)
  and curly braces (U+007B, U+007D).
- `Q MESSAGE TEXT` can be any sequence of characters EXCEPT newlines (U+000A),
  double quotes (U+0022), curly braces (U+007B, U+007D) and backslashes (U+005C).
