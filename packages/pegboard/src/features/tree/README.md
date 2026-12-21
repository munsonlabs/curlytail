# @curlytail/pegboard/tree

A tree of layers, as in a design tool. Its rows open and close, and one is selected. A row is renamed with a
double-click, and moved by dragging (between rows, or onto one to put it inside) or with Alt and the arrows.

The tree changes nothing itself. Every move is a `move` event, `{ id, parent, index }`, and the data is the caller's to
change. Any shape of node will do, read through its accessors. `moveNode` makes the move in nodes shaped
`{ id, label, icon, children }`.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton } from '@curlytail/pegboard'
import { LayerTree, moveNode } from '@curlytail/pegboard/tree'

const nodes = ref([{ id: 'page', label: 'Page', icon: 'i-lucide-frame', children: [{ id: 'title', label: 'Title' }] }])
const selected = ref()
</script>

<template>
  <LayerTree v-model="selected" :nodes="nodes" :can-nest="(node) => !!node.children" renamable @move="(move) => (nodes = moveNode(nodes, move))">
    <template #actions="{ node }"><BaseButton icon="i-lucide-eye" size="xs" variant="ghost" :aria-label="`Hide ${node.label}`" /></template>
  </LayerTree>
</template>
```

| `LayerTree`                                        | Does                                                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `nodes`, `idOf`, `labelOf`, `iconOf`, `childrenOf` | The nodes at the top, and how to read one                                    |
| `v-model`, `v-model:collapsed`                     | The id selected, and the ids closed                                          |
| `canNest(node)`, `canMove(node)`                   | Whether a node takes children, and whether it moves at all                   |
| `renamable`, `rename`                              | Lets a row be renamed, and says the new name as `rename({ id, label })`      |
| `move`                                             | The event for a row moved, `{ id, parent, index }`                           |
| `itemOf`, `landingOf`, `drop`                      | Drops shared with what's outside the tree, such as a canvas                  |
| `hover`                                            | The id pointed at, or nothing as the pointer leaves                          |
| `#label`, `#actions`                               | A row's name, and its trailing actions, each given `{ node, row, selected }` |
| Keys                                               | The arrows, Home and End to step through rows, and Alt with an arrow to move |

- **Reading a node.** Without the accessors, a node is `{ id, label, icon, children }`.
- **Selecting.** Selecting a node inside a closed row opens the way to it.
- **Nesting.** `canNest` says whether a node can be dropped onto, or moved into with Alt and →.
- **Renaming.** Double-click a name, or press F2 or Enter. Enter or leaving the field sends `rename`; Escape sends
  nothing.
- **Moving.** In `move`, `parent` is `null` at the top, and `index` is counted once the node's taken out of where it
  was. A row something's dropped inside is opened.
- **Drops from outside.** A row dragged carries `itemOf(node)`, so a canvas can take it. Anything dragged onto a row
  lands where `landingOf(item, node, fraction)` says, as a `drop` event `{ item, id, position }` and no `move`.
- **Actions.** A row's actions show on the row pointed at, focused or selected, and always on a touch screen.
- **Keys.** ↑ and ↓ step through the rows, and Home and End go to the ends. → opens a row, then steps in; ← closes it,
  then steps out. Alt with ↑ ↓ → ← moves the row up, down, in and out.

The plain functions under it:

- `treeRows(nodes, { collapsed, accessors })`: the rows shown, each with its `depth`, `parent` and `index`.
  `PLAIN_NODES` are the accessors when none are given.
- `moveTo(moving, target, position)`: a drop's move.
- `stepMove(rows, row, direction, canNest)`: the move for Alt and an arrow.
- `landingPosition(fraction, nestable)`, `ancestorsOf(nodes, id)` and `keyAction(rows, id, event)`.
- `moveNode(nodes, move)`: the move made in nodes shaped `{ id, label, icon, children }`.

On a phone, the rows are tall enough for a finger.

## SelectionPath

Where what's selected is, as breadcrumbs (Page › Header › Title). Click any one to select it instead. When they don't
fit, those between the top and the last fold into a menu. ←, →, Home and End move between the crumbs.

```vue
<SelectionPath v-model="selected" :nodes="nodes" />
```

| `SelectionPath`                                    | Does                                                               |
| -------------------------------------------------- | ------------------------------------------------------------------ |
| `v-model`                                          | The id selected, the path's last crumb (`aria-current="location"`) |
| `nodes`, `idOf`, `labelOf`, `iconOf`, `childrenOf` | The tree to find the path in, read as `LayerTree` reads it         |
| `path`                                             | Or the path itself, for a list that isn't a tree's                 |
| `max`                                              | The most crumbs shown, the menu counted as one                     |
| `label`                                            | Names the path for a screen reader (`Selection path` by default)   |

A crumb clicked sets `v-model`. `path` is a list of `{ id, label, icon? }`, outermost first. Without `max`, it shows as
many crumbs as its width has room for.
