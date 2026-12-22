# layouts/src/canvas

| File               | What it is                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `LayoutCanvas.vue` | The layout drawn on the samples in a `CanvasFrame`, where a slot is picked, resized and moved |
| `slotBox.ts`       | A slot's own cell, and the picked one's box in the frame's own pixels                         |
| `SlotPopover.vue`  | The picked slot's fields beside its cell, a `BasePopover`; on a phone, an `EditorSheet`       |
| `SlotFields.vue`   | A slot's fields, in plain labelled blocks                                                     |
| `variantHint.ts`   | What the line under the bars says of the variant drawn                                        |
| `VariantLine.vue`  | That line, pegboard's `CanvasHint`, pinned under the bars, with Edit and Back to base         |

**`LayoutCanvas.vue`.** The frame's tag is the same size at any zoom. The zoom that fits is worked out as the canvas
mounts, so it's first painted at it. The layout is drawn over its columns.

- `<Layout>` draws each item with its `<Widget>` on the samples, on a card light or dark as the page is. An item no
  widget draws is said by its title.
- Each slot's corners are rounded, and an empty slot is dashed. A repeating section's first pass is marked “↻ repeats”, as are the
  columns of one that stacks.
- A slot pointed at is outlined, dashed.
- A click picks a slot, putting its own cell in a `SelectionFrame`. Its edges are `DragHandle`s to its columns and rows.
  Each is titled with what a drag does, and the rows' handle is centred under the slot.
- The box is hidden while a slot's dragged. A slot dragged onto another moves before or after it (`DropIndicator`).
- A widget from Insert let go on a slot gives the slot that widget's items.

**`slotBox.ts`.** A slot's own cell is never a full-width item split out of it. The picked slot's box gives its columns
and rows, and is measured again as the layout, the width or the zoom change.

**`SlotFields.vue`** has:

- its id, hidden, and deleted;
- its size on this screen;
- what fills it. In Simple, that's “Takes the next n items” as a sentence. The widgets it draws from are chips, counted
  (“Any widget: drag some from Insert” while there are none). In Full, there's also pinning one item, and its rules;
- what draws each item.

In a variant (said by its label), what's changed there is marked, with a reset.

**`variantHint.ts`** names the one being edited, the base pinned, the one the reader's context picks, or none.

**`VariantLine.vue`.** The canvas leaves room above the frame for it.
