# core/src/blocks/builtin

| Block     | Holds children | Props                                                                                     |
| --------- | -------------- | ----------------------------------------------------------------------------------------- |
| `Stack`   | yes            | `direction` (column, row), `gap`, `align`, `justify`, `wrap`                              |
| `Box`     | yes            | `direction`, `gap`, `align`; a padded, rounded box                                        |
| `Card`    | yes, by slot   | `gap`; a body, and a `header`, `media` and `footer` by name                               |
| `Repeat`  | once per item  | `items`, bound to a list; `limit` (0 for all), `direction`, `gap`                         |
| `Text`    | no             | `text`, `variant` (title, subtitle, body, caption), `lines` to clamp to                   |
| `Image`   | no             | `src` (http or https), `alt`, `ratio` (16/9, 4/3, 1/1, 3/4, auto), `fit` (cover, contain) |
| `Button`  | no             | `label`, `variant` (solid, outline, ghost), `active`, `activeLabel`                       |
| `Link`    | no             | `text`, `href` (relative, http, https, mailto or tel)                                     |
| `Spacer`  | no             | `size`, `grow`                                                                            |
| `Divider` | no             | none                                                                                      |

A Card's spec names its `slots`: a child saying `"slot": "footer"` draws in its footer, one saying none in its body,
and a place no child goes in isn't drawn. A Repeat's spec says `repeats`: it hands its slot each item it draws, with its `index` and the `count` drawn, and the
renderer draws its children for each. Its `items` `accepts` only a list, so it takes a binding, never words in the
widget; anything but a list draws nothing. A prop takes a binding only when its spec says what it `accepts`: a Text's
and a Link's `text` and a Button's `label` a string or a number, an Image's `src` and `alt`, a Link's `href` and a
Button's `activeLabel` a string, a Button's `active` a boolean.

`index.ts` gathers them as `builtinBlocks`, each spec with its `component`. `shared.ts` holds `blockProps` and what the
blocks read their props through: `toText`, `isBlank`, `toFlexAlign`, and `safeAddress`, which keeps a widget's JSON from
linking to anything that runs code.
