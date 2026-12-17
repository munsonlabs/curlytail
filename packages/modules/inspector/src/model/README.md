# inspector/src/model

The widget as data, with no Vue: each edit is given a definition and returns a new one, or the same one when it can't
be made, so a panel, a drag and a key all make the same change, and the studio's `apply` keeps undo.

| File            | What it holds                                                                                                                                                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nodes.ts`      | A new node (its id from its type, a container with room for children), where it's added by what's selected (`placeFor`), added beside or inside, duplicated, wrapped in a Stack, deleted, moved, its slot set                             |
| `fields.ts`     | A field set fixed or bound, reset, hidden: on the base, or in a pinned variant's overrides (props, bindings, styles, states and a `styleWhen` of its own, the base's taken away a `null`); a node as a variant draws it (`effectiveNode`) |
| `order.ts`      | A node among its siblings: a variant's own order, moved up and down within its slot, into the container above and out of its own; `moveTo`, refusing another parent in a variant                                                          |
| `fits.ts`       | Whether a block goes in a container's slot: the slot takes its type and has room                                                                                                                                                          |
| `drop.ts`       | Where something dragged lands on a node (`itemPosition`) and the widget after it's dropped (`dropItem`): one rule for the layers and the canvas                                                                                           |
| `bindings.ts`   | A new block bound to the data in scope that fits it: a built-in by its prop's hints (a Text the headline, an Avatar the photo), a kit's block or a component by its props' names, an app's own names first                                |
| `fieldHints.ts` | An app's field hints checked, a sentence for what's wrong                                                                                                                                                                                 |
| `blocks.ts`     | Each built-in block's icon, a component's and a kit block's, and what a node shows at a glance (`hintFor`)                                                                                                                                |
