# core/src/layouts/validate

The checks `validateLayout` (`../validate.ts`) runs beside its own on the layout, its sections and its variants. None
throws: each answers sentences, which `validateLayout` puts at the slot, section or variant they're about.

| File       | What it checks                                                                                                                                                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slots.ts` | A slot, or a variant's override of one: its `span` at each breakpoint within the columns, its `rows`, its fill's `where`, `take` and `widgets`, and, given the library's widgets, a widget it names that isn't one                                   |
| `bands.ts` | A section's style, or a variant's override of it: only what a band may set, each a value that loads nothing                                                                                                                                          |
| `rules.ts` | A rule on the app's context (a layout's `match`, a variant's `when.if`): its shape, each path one of the kit's context sources' (any other refused in words), in scope as a widget variant's rule is checked, and a path no field declares warned of |
