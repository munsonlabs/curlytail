# @curlytail/core

Widgets as data: JSON trees of blocks bound to an app's composables, drawn by `<Widget>`.

## Entries

| Entry       | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`         | What an app imports: `<Widget>`, `builtinBlocks`, `createKit`, `extendKit`, `defineSource` and `provideKit`, and the types of a definition, its tests, its variants and sizes, a problem, a block and its slots, a kit, its sources, and its guard and track.                                                                                                                                                                                              |
| `./editing` | What an editor imports beside it: `walk` and `findNode` over a tree, `parsePath` and `readPath` for values, `parseAction` for a tap's action, `CONDITION_OPS`, `takesList`, `hasTest` and `conditionHolds` for tests, `matchDefinition`, `shadowedWidgets` and `validateMatch` for a definition's `match`, `SIZES` and `widthToSize` for a variant's sizes, `slotNames`, `slotAccepts` and `slotHasRoom` for a block's slots, `slug` and `freeId` for ids. |
