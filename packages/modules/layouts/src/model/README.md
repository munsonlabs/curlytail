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

**`slots.ts`.**

- A slot's fields are set on the base, or in a variant's overrides.
- A size can be set at one breakpoint. Unset, it's the one below.
- A slot added gets a free id, and takes the next item.
- A slot removed takes what variants said of it with it. The last slot is never removed.
- A slot renamed is renamed everywhere.

**`order.ts`.** A section's slots come in a variant's order.

- A slot is moved among them: in the base, its place changes, and in a variant, its order does.
- A slot moved to another section has a pinned item unpinned there when the section repeats.
- A section is moved up or down.

**`sections.ts`.**

- A section is repeated once, while items last, or a number of times. Repeating it unpins its slots.
- A repeating section stacks each slot as a column, or stops. One set to fill once stops stacking.
- A section is added with a slot.
- Its band is read as a variant draws it, and set and taken out a property at a time. A variant's band is over the
  section's, found by its id.

**`match.ts`.** `withMatchTest` sets which pages a layout is for, a test at a time. `setFullWidth` sets the widgets whose
items take a row of their own.

**`fillWidgets.ts`.**

- A widget is added once. Added again, its variant changes.
- `only` takes just the items a variant suits.
- A widget can be taken off, and Any item clears them all.
- An entry can be named.

**`bandLook.ts`** offers the theme's colours, those made to go behind things first, and the text colours for its text.
Padding and corners come in steps.
