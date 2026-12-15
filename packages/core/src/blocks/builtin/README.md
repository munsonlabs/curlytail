# core/src/blocks/builtin

| Block     | Holds children | Props                                                                                     |
| --------- | -------------- | ----------------------------------------------------------------------------------------- |
| `Stack`   | yes            | `direction` (column, row), `gap`, `align`, `justify`, `wrap`                              |
| `Box`     | yes            | `direction`, `gap`, `align`; a padded, rounded box                                        |
| `Text`    | no             | `text`, `variant` (title, subtitle, body, caption), `lines` to clamp to                   |
| `Image`   | no             | `src` (http or https), `alt`, `ratio` (16/9, 4/3, 1/1, 3/4, auto), `fit` (cover, contain) |
| `Button`  | no             | `label`, `variant` (solid, outline, ghost), `active`, `activeLabel`                       |
| `Link`    | no             | `text`, `href` (relative, http, https, mailto or tel)                                     |
| `Spacer`  | no             | `size`, `grow`                                                                            |
| `Divider` | no             | none                                                                                      |

`index.ts` gathers them as `builtinBlocks`, each spec with its `component`. `shared.ts` holds `blockProps` and what the
blocks read their props through: `toText`, `isBlank`, `toFlexAlign`, and `safeAddress`, which keeps a widget's JSON from
linking to anything that runs code.
