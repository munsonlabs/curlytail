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

**`VariantsPanel.vue`.** Each variant is in an `EditorSection`, with Edit to pin it, earlier or later, and remove. It
has:

- its name;
- its group, a `SuggestInput` offering the widget's others;
- its sizes, a width it needs, and the scheme it's for;
- a rule on the data, any of several tests (`IfField`).

**`VariantsPopover.vue`** picks the variant drawn:

- Automatic, as an app picks;
- Follow, as Automatic, with edits going to the one drawn;
- the base;
- or one pinned. While one is, it lists what that variant hides, each to show again.

Under them is `VariantsPanel.vue`.

**`VariantHint.vue`.**

- Following, it says where edits go, with Stop.
- While one's pinned it's amber, saying changes go to its overrides, with Back to base.
- Otherwise, for a widget with variants, it says which draws at that width, with Edit for each, and Follow.

**`variantEdits.ts`.**

- A variant added, removed, moved, or renamed (never with a space), or put in a group.
- A part of its rule set. One left empty is taken out.
- A prop of a node set over the base's.
- A node it hides (`hiddenIn`) shown again (`unhide`).
