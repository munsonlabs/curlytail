# inspector/src/model

The widget as data, with no Vue. Each edit is given a definition and returns a new one, or the same one when it can't
be made. So a panel, a drag and a key all make the same change, and the studio's `apply` keeps undo.

| File            | What it holds                                                                        |
| --------------- | ------------------------------------------------------------------------------------ |
| `nodes.ts`      | A node made, added, duplicated, wrapped in a Stack, deleted, moved, and its slot set |
| `fields.ts`     | A field set fixed or bound, reset or hidden, on the base or in a pinned variant      |
| `order.ts`      | A node among its siblings: a variant's own order, moved up, down, in and out         |
| `fits.ts`       | Whether a block goes in a container's slot, and the slots a node may be put in       |
| `slots.ts`      | A component's Slot named, what's wrong with a name, and what a Slot is called        |
| `drop.ts`       | Where something dragged lands on a node, and the widget after it's dropped           |
| `bindings.ts`   | A new block bound to the data in scope that fits it                                  |
| `fieldHints.ts` | An app's field hints checked, a sentence for what's wrong                            |
| `blocks.ts`     | Each block's icon, what a node shows at a glance, and the blocks that can be added   |

**`nodes.ts`.** A new node's id comes from its type, and a container is made with room for children. `placeFor` says
where a block is added by what's selected. A node can be added beside or inside another.

**`fields.ts`.** In a pinned variant, a field lands in its overrides: props, bindings, styles and those bound to data,
states, and a `styleWhen` of its own. Taking away the base's value is a `null`. `effectiveNode` is a node as a variant
draws it.

**`order.ts`.** A node moves up and down within its slot, into the container above, and out of its own. `moveTo`
refuses another parent in a variant.

**`fits.ts`.** A block fits when the slot takes its type and has room. `slotChoices` lists the slots of its container a
node may be put in.

**`slots.ts`.** `nameSlot` names, renames, or clears a Slot back to the default. `slotNameProblem` refuses a name with a
space, `default`, or one another Slot has, in a sentence. `slotCalled` is what a Slot takes: its name, or `default`.

**`drop.ts`.** `itemPosition` and `dropItem` are one rule for the layers and the canvas.

**`bindings.ts`.** A built-in is bound by its prop's hints (a Text the headline, an Avatar the photo). A kit's block or a
component is bound by its props' names. An app's own names come first.

**`blocks.ts`.** It gives the icon of each built-in block, a component's and a kit block's. `hintFor` is what a node
shows at a glance; it's never a Slot's name, which shows beside its id instead. `addableBlocks` never offers one its kit
has retired.
