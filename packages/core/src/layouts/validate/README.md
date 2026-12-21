# core/src/layouts/validate

The checks `validateLayout` (`../validate.ts`) runs beside its own on the layout, its sections and its variants. None
throws. Each answers sentences, which `validateLayout` puts at the slot, section or variant they're about.

| File       | What it checks                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| `shape.ts` | First, that each section, slot and variant is an object and each list a list: with any wrong, only those    |
| `slots.ts` | A slot, or a variant's override of one: its span, rows and fill                                             |
| `bands.ts` | A section's style, or a variant's override of it: only what a band may set, each a value that loads nothing |
| `rules.ts` | A rule on the app's context: a layout's `match`, or a variant's `when.if`                                   |

**`slots.ts`** checks its `span` at each breakpoint is within the columns, its `rows`, and its fill's `where`, `take`
and `widgets`. Given the library's widgets, it names a widget it names that isn't one.

**`rules.ts`** checks its shape. Each path must be one of the kit's context sources'; any other is refused in words. It's
checked in scope as a widget variant's rule is, and a path no field declares is warned of.
