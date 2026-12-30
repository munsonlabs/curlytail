# inspector/src/model

The widget as data, with no Vue. Each edit is given a definition and returns a new one, or the same one when it can't
be made. So a panel, a drag and a key all make the same change, and the studio's `apply` keeps undo.

| File            | What it holds                                                                                 |
| --------------- | --------------------------------------------------------------------------------------------- |
| `nodes.ts`      | A node made, added, duplicated, wrapped, deleted, moved (to another widget too), its slot set |
| `fields.ts`     | A field set fixed or bound, reset or hidden, on the base or in a pinned variant               |
| `order.ts`      | A node among its siblings: a variant's own order, moved up, down, in and out                  |
| `fits.ts`       | Whether a block goes in a container's slot, and the slots a node may be put in                |
| `slots.ts`      | A component's Slot named, what's wrong with a name, and what a Slot is called                 |
| `drop.ts`       | Where something dragged lands on a node, and the widget after it's dropped                    |
| `bindings.ts`   | A new block bound to the data in scope that fits it                                           |
| `fieldHints.ts` | An app's field hints checked, a sentence for what's wrong                                     |
| `blocks.ts`     | Each block's icon, what a node shows at a glance, and the blocks that can be added            |

- In a pinned variant, a field lands in its overrides, and taking away the base's value is a `null`. `effectiveNode`
  is a node as a variant draws it. `moveTo` refuses another parent there.
- A block fits a slot when the slot takes its type and has room (`fits.ts`).
- `itemPosition` and `dropItem` (`drop.ts`) are one rule for the layers and the canvas.
- A new block is bound by an app's own field names first, then a built-in's prop hints or a kit block's prop names.
- `hintFor` is never a Slot's name, which shows beside its id instead. `addableBlocks` never offers a retired block.
