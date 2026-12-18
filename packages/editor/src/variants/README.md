# editor/src/variants

A widget's variants: tried in order, the first whose rules all hold in each group draws (those in none a group
together), the groups' together, and one with no rules draws only while it's pinned. Pinning one (`studio.variant`) draws it whatever its rules, at a width where its width rules hold, and sends
the Props card's edits to its overrides; Back to base edits the base again.

| File                  | What it is                                                                                                                                                                                                                                                                                          |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VariantsPanel.vue`   | Inside the Variant popover: each variant in an `EditorSection` (Edit to pin it, earlier or later, remove), its name, its group (a `SuggestInput` offering the widget's others), its sizes, a width it needs, the scheme it's for, and a rule on the data, any of several tests (`IfField`); add one |
| `VariantsPopover.vue` | From the bottom bar, Full's (`studio.open.variants`): the variant drawn, Automatic (as an app picks), the base, or one pinned; what the pinned one hides, each shown again; and `VariantsPanel.vue`                                                                                                 |
| `VariantHint.vue`     | Pegboard's `CanvasHint`, amber while one's pinned: changes go to its overrides, with Back to base                                                                                                                                                                                                   |
| `variantEdits.ts`     | Pure edits to a copy of the widget: a variant added, removed, moved, renamed (never with a space), put in a group, a part of its rule set (one left empty taken out), a prop of a node set over the base's, and a node it hides (`hiddenIn`) shown again (`unhide`)                                 |
