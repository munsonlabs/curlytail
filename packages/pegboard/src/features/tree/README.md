# @curlytail/pegboard/tree

A tree of layers, as a design tool's: rows that open and close, one selected, renamed by a double-click, and moved by
dragging (between rows, or onto one to put it inside) or with Alt and the arrows. It changes nothing itself: every move
is a `move` event, `{ id, parent, index }`, and the data is the caller's to change. Any shape of node will do, read
through its accessors; `moveNode` makes the move in nodes shaped `{ id, label, icon, children }`.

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

| `LayerTree`                                        | Does                                                                                                                                                                                                                                                 |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nodes`, `idOf`, `labelOf`, `iconOf`, `childrenOf` | The nodes at the top, and how to read one; without the accessors, `{ id, label, icon, children }`.                                                                                                                                                   |
| `v-model`, `v-model:collapsed`                     | The id selected; the ids closed. Selecting inside a closed row opens the way to it.                                                                                                                                                                  |
| `canNest(node)`, `canMove(node)`                   | Whether a node takes children (dropped onto, or moved in with Alt →), and whether it moves at all.                                                                                                                                                   |
| `renamable`, `rename`                              | Double-click a name, or press F2 or Enter: `rename({ id, label })` on Enter or leaving the field, nothing on Escape.                                                                                                                                 |
| `move`                                             | `{ id, parent, index }`: `parent` is `null` at the top, `index` is counted once the node's taken out of where it was. Dropped inside, the row's opened.                                                                                              |
| `itemOf`, `landingOf`, `drop`                      | Drops shared with what's outside the tree: a row dragged carries `itemOf(node)`, so a canvas can take it, and anything dragged onto a row lands where `landingOf(item, node, fraction)` says, a `drop` event `{ item, id, position }` and no `move`. |
| `hover`                                            | The id pointed at, or nothing as the pointer leaves.                                                                                                                                                                                                 |
| `#label`, `#actions`                               | A row's name, and its trailing actions (shown on the row pointed at, focused or selected; always on a touch screen), each given `{ node, row, selected }`.                                                                                           |
| Keys                                               | ↑ ↓ step through the rows, Home and End to the ends, → opens then steps in, ← closes then steps out; Alt and ↑ ↓ → ← move the row up, down, in and out.                                                                                              |

The plain functions under it: `treeRows(nodes, { collapsed, accessors })` (the rows shown, each with its `depth`,
`parent`, `index`; `PLAIN_NODES` the accessors when none are given), `moveTo(moving, target, position)` (a drop's move), `stepMove(rows, row, direction, canNest)` (Alt and
an arrow's), `landingPosition(fraction, nestable)`, `ancestorsOf(nodes, id)`, `keyAction(rows, id, event)` and
`moveNode(nodes, move)`. On a phone, the rows are tall enough for a finger.

## SelectionPath

Where what's selected is, as breadcrumbs (Page › Header › Title), any one clicked to select it instead. When they don't
fit, those between the top and the last fold into a menu; ← → Home and End move between them.

```vue
<SelectionPath v-model="selected" :nodes="nodes" />
```

| `SelectionPath`                                    | Does                                                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `v-model`                                          | The id selected, the path's last crumb (`aria-current="location"`); a crumb clicked sets it.      |
| `nodes`, `idOf`, `labelOf`, `iconOf`, `childrenOf` | The tree to find the path to the selected node in, read as `LayerTree` reads it.                  |
| `path`                                             | Or the path itself, `{ id, label, icon? }` each, outermost first, for a list that isn't a tree's. |
| `max`                                              | The most crumbs shown, the menu counted as one; without it, as many as its width has room for.    |
| `label`                                            | Names the path for a screen reader (`Selection path`).                                            |
