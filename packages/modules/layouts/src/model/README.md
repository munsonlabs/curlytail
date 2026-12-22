# layouts/src/model

The layout as data, with no Vue. Each edit is given a layout and returns a new one, or the same one when it can't be
made.

| File             | What it holds                                                                         |
| ---------------- | ------------------------------------------------------------------------------------- |
| `slots.ts`       | A slot as a variant draws it, its fields set, and slots added, removed and renamed    |
| `order.ts`       | Which section a slot is in, a section's slots in order, and moving slots and sections |
| `sections.ts`    | A section repeated, stacked or added, and its band                                    |
| `variants.ts`    | A variant found, added (a free id and a label), changed and removed                   |
| `match.ts`       | Which pages a layout is for (`withMatchTest`), and its full widths (`setFullWidth`)   |
| `fillWidgets.ts` | The widgets a slot takes the items of (`fill.widgets`)                                |
| `bandLook.ts`    | What a band is offered: colours, a token's swatch, padding and corners                |

Rules each edit keeps, which the editor relies on:

- A slot's fields are set on the base, or in a variant's overrides. A size unset at a breakpoint is the one below.
- A slot removed takes what variants said of it with it. The last slot is never removed, and a rename is everywhere.
- In the base a slot's place changes as it moves; in a variant, its `order` does.
- A slot moved into a repeating section, or a section made to repeat, has its pinned item unpinned.
- A section set to fill once stops stacking.
- A widget is added to a slot's fill once; added again, its variant changes.
