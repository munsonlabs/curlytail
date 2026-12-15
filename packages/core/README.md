# @curlytail/core

Widgets as data: JSON trees of blocks bound to an app's composables, drawn by `<Widget>`.

## Entries

| Entry       | What it is                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------- |
| `.`         | What an app imports: `<Widget>`, `builtinBlocks`, and the types of a definition and a block.      |
| `./editing` | What an editor imports beside it: `walk` and `findNode` over a tree, `slug` and `freeId` for ids. |
