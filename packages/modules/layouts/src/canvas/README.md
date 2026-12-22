# layouts/src/canvas

| File               | What it is                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `LayoutCanvas.vue` | The layout drawn on the samples in a `CanvasFrame`, where a slot is picked, resized and moved |
| `slotBox.ts`       | A slot's own cell, and the picked one's box in the frame's own pixels                         |
| `SlotPopover.vue`  | The picked slot's fields beside its cell, a `BasePopover`; on a phone, an `EditorSheet`       |
| `SlotFields.vue`   | A slot's fields, in plain labelled blocks                                                     |
| `variantHint.ts`   | What the line under the bars says of the variant drawn                                        |
| `VariantLine.vue`  | That line, pegboard's `CanvasHint`, pinned under the bars, with Edit and Back to base         |

- The zoom that fits is worked out as the canvas mounts, so it's first painted at it. The frame's tag is the same size
  at any zoom.
- A click picks a slot, putting its own cell in a `SelectionFrame`, never a full-width item split out of it
  (`slotBox.ts`). Its box is measured again as the layout, the width or the zoom change.
- The box is hidden while a slot's dragged.
- The canvas leaves room above the frame for `VariantLine`.
