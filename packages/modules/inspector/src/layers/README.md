# inspector/src/layers

| File                | What it is                                                               |
| ------------------- | ------------------------------------------------------------------------ |
| `LayersTab.vue`     | Pegboard's `LayerTree` over the open widget, in a pinned variant's order |
| `LayersActions.vue` | The tab's head: + with every block that goes by what's selected          |

**`LayersTab.vue`.**

- Each row shows its block's label and icon, and what it shows (`hintFor`). A Slot shows its name instead, beside its
  id (`slotCalled`).
- A Retired pill says what to use instead. An eye-off shows when the node shows only when a condition holds.
- On the row pointed at or selected, its slot shows in a `BaseBadge`, with its `#id`.
- A row has Duplicate and Delete, or Hide in a variant. A hidden row's eye is always there to show it again, and what's
  inside it is dimmed.
- Selecting a row sets the studio's `node`; pointing at one sets its `hovered`.
- Its drops are shared (`itemOf`, `landingOf`). A row carries `{ node }`, so the canvas takes it. Anything let go on a
  row lands by `itemPosition` and drops by `dropItem`.
- Alt and the arrows move a row with `moveTo`.

**`LayersActions.vue`.** In a variant, it says “hide or reorder in X” in place of +.
