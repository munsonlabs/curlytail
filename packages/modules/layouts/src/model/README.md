# layouts/src/model

The layout as data, with no Vue: each edit is given a layout and returns a new one, or the same one when it can't be
made.

| File             | What it holds                                                                                                                                                                                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slots.ts`       | A slot as a variant draws it, its fields set on the base or in a variant's overrides, a size at one breakpoint (unset, the one below), a slot added (a free id, taking the next item), removed with what variants said of it (never the last), renamed everywhere |
| `order.ts`       | Which section a slot is in, a section's slots in a variant's order, a slot moved among them (in the base its place, in a variant its order), to another section (a pinned item there unpinned when it repeats), a section moved up or down                        |
| `sections.ts`    | A section repeated once, while items last or a number of times (unpinning its slots), added with a slot; its band as a variant draws it, set and taken out a property at a time, a variant's over the section's by its id                                         |
| `variants.ts`    | A variant found, added (a free id and a label), changed and removed                                                                                                                                                                                               |
| `match.ts`       | Which pages a layout is for, a test at a time (`withMatchTest`), and the widgets whose items take a row of their own (`setFullWidth`)                                                                                                                             |
| `fillWidgets.ts` | The widgets a slot takes the items of (`fill.widgets`): one added once (again, its variant changes), `only` the items a variant suits, one taken off, Any item clearing them, an entry named                                                                      |
| `bandLook.ts`    | What a band is offered: the theme's colours, those made to go behind things first, the text colours for its text; a token's swatch; padding and corners in steps                                                                                                  |
