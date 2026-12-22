# editor/src/variants

A widget's variants, tried in order.

- In each group, the first whose rules all hold draws. Those in no group are a group together, and the groups' winners
  draw together.
- One with no rules draws only while it's pinned.
- Following (`'follow'`) draws them by their rules, and sends edits to the one the focused frame draws (the first, when
  groups combine). So a width past its rules moves the edits on.
- Pinning one (`editor.variant`) draws it whatever its rules, at a width where its width rules hold. It sends the Props
  card's edits to its overrides. Back to base edits the base again.

| File                  | What it is                                                                    |
| --------------------- | ----------------------------------------------------------------------------- |
| `VariantsPanel.vue`   | Inside the Variant popover: each variant to edit, and one more to add         |
| `VariantsPopover.vue` | From the bottom bar, Full's (`editor.open.variants`): which variant is drawn  |
| `VariantHint.vue`     | Pegboard's `CanvasHint`, in Full: where edits go at the focused frame's width |
| `variantEdits.ts`     | Pure edits to a copy of the widget's variants                                 |

The Variant popover picks what's drawn (Automatic, Follow, the base, or one pinned) over `VariantsPanel`, which edits
each variant: [Variants](https://curlytail-docs.pages.dev/studio-package/the-studio/widget-editor#variants).
