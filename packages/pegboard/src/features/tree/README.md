# @curlytail/pegboard/tree

A tree of layers, as in a design tool, and the breadcrumbs to what's selected. How to use it:
[Layer tree, in depth](https://curlytail-pegboard.pages.dev/#/tree-guide), in the playground.

| File                                       | What it is                                                                             |
| ------------------------------------------ | -------------------------------------------------------------------------------------- |
| `index.ts`                                 | The entry                                                                              |
| `scripts/treeRows.ts`                      | The plain functions: the rows shown, a drop's move, an Alt-arrow's move, `moveNode`    |
| `components/LayerTree/`                    | The tree: rows opened, selected, renamed, and moved by dragging or with Alt and arrows |
| `components/LayerTree/scripts/treeKeys.ts` | `keyAction`, what a key does to the rows                                               |
| `components/SelectionPath/`                | Where what's selected is, as crumbs that fold into a menu when they don't fit          |

Its types are in `src/types/tree.ts`.

## Changing it

- The tree changes nothing itself. Every move is a `move` event, `{ id, parent, index }`, and the data is the app's to
  change. `moveNode` makes the move for nodes shaped `{ id, label, icon, children }`.
- Any shape of node will do, read through its accessors (`PLAIN_NODES` when none are given).
- A move's `index` is counted once the node's taken out of where it was, and `parent` is `null` at the top.
- A drop from outside the tree lands as a `drop` event, never a `move`, so the app decides what it makes.
