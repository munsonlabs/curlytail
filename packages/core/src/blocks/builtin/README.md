# core/src/blocks/builtin

| Block   | Holds children | Props                                                                   |
| ------- | -------------- | ----------------------------------------------------------------------- |
| `Stack` | yes            | `direction` (column, row), `gap`, `align`, `justify`, `wrap`            |
| `Text`  | no             | `text`, `variant` (title, subtitle, body, caption), `lines` to clamp to |

`index.ts` gathers them as `builtinBlocks`, each spec with its `component`. `shared.ts` holds `blockProps` and what the
blocks read their props through: `toText`, `isBlank`, `toFlexAlign`, and `safeAddress`, which keeps a widget's JSON from
linking to anything that runs code.
