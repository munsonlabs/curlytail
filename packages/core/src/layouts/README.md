# core/src/layouts

A layout places a feed's items on a page, as a widget draws one item. It's JSON: its `sections` top to bottom, each with
its `slots`. `Layout.vue` draws one. What it draws by, `placeItems` first, is plain TypeScript, with no Vue.

A layout reads the app's context, never an item. Which layout a page gets, and how it's arranged, are about the page and
its reader. So its rules read only the kit's context sources (`open`, `defineContextSource`), never one of an item's set
up with none.

| File               | What it does                                                                              |
| ------------------ | ----------------------------------------------------------------------------------------- |
| `sections.ts`      | A layout's sections and slots in order, and the cells as drawn, in bands or columns       |
| `screens.ts`       | `SCREENS`: a phone, a tablet and a desktop, and a value set by breakpoint                 |
| `place.ts`         | `placeItems(layout, items, options)`: which items go where                                |
| `itemReader.ts`    | `useItemReader(kit, items, context)`: an item read as its widget would read it            |
| `pick.ts`          | `pickLayout(layouts, read)`: the layout a page gets                                       |
| `resolve.ts`       | `resolveLayout(layout, read, pinned?)`: the layout as this reader gets it, in its variant |
| `contextReader.ts` | `useContextReader(kit, context)`: a path read from the app's context                      |
| `validate.ts`      | `validateLayout(kit, layout, { definitions })`: every problem in a layout                 |
| `units.ts`         | A layout as units, one per section's, slot's or variant's field, and back                 |
| `templateMerge.ts` | An edited copy and its changed template layout, compared and merged on its base           |
| `Layout.vue`       | `<Layout>`: a layout's items drawn on a grid                                              |

**`sections.ts`.** `sectionsOf` answers a layout's sections, and `allSlots` every slot of them, in order.
`bandsOf(placed, sections)` answers the cells as drawn: a run of each section's (each pass of a repeating one its own),
with the section's band style. `bandStyle` keeps only what a band may set (`BAND_PROPERTIES`: `background`, `color`,
`padding` and `border-radius`), each a value that loads nothing.

A repeating section with `stack` is drawn as columns wherever its slots sit side by side (`sideBySide`): `stackedOf`
puts each slot's items from every pass in one cell, so a page appended only lengthens each column. Where they don't fit
in a row, a phone, it's drawn pass by pass, in the items' order. An older Curlytail ignores `stack` and draws the passes,
which places every item right, so it's no feature (`../formats`).

**`screens.ts`.**

- `SCREENS`: a phone (`sm`, from 0), a tablet (`md`, from 640) and a desktop (`lg`, from 1024), each with its `label`
  and the width an editor previews it at.
- `BREAKPOINTS`: their breakpoints, phone first.
- `screenFor(width)`: the screen a width is drawn on.
- `atBreakpoint(values, breakpoint, fallback)`: a value set by breakpoint (a slot's `span` or `rows`), else the nearest
  below it, else the fallback.

**`place.ts`.** `placeItems(layout, items, { definitions, readItem, showEmpty })` answers placements,
`{ slot, items, section, pass?, part?, full? }`, in the order they're drawn.

- Sections fill top to bottom, each from what's left, so each item goes once.
- A section with `repeat` goes round (`true` while items last, or a number of times) until a pass takes nothing.
- A repeating section takes the items in their order. A slot takes the next items while they suit it and stops at the
  first that doesn't, so an item appended later, a page loaded as the reader scrolls, is placed after every item before it.
- A section that doesn't repeat takes from all that's left, so an item it wants can still come on a later page.
- A slot `pin`s one item by id, or takes the next `fill.take` (1) items whose `fill.where` holds on their data.
- When `fill.widgets` names some widgets, an item is taken only when one of them draws it (`drawnByFill`): the widget
  `definitions` picks for it. With `only`, it's taken only when that widget's variant's own rule suits it
  (`suitsVariant`, `variantRule`), read through `readItem`.
- An item whose widget the layout's `widths` makes `full` takes a row of its own where it falls. It isn't counted in its
  slot's `take`, and its slot is split around it into numbered `part`s (`hasFullWidths`).
- A slot that took nothing is left out, unless `showEmpty`.

`variantIn` is the variant a slot draws an item in: the one its fill names for the item's widget, else the slot's own.

**`itemReader.ts`.** Called in a component's setup, it answers `(item) => (path) => value`: an item read through the
kit's sources as its widget would read it, before it's drawn. Each source is set up once per item, and stopped with the
component.

**`pick.ts`.** `pickLayout` answers the first layout whose `match` holds (`layoutMatches`), each test read by `read` from
the app's context, as the first widget whose `match` holds draws an item. A layout with no `match` takes every page, so
it goes last. `shadowedLayouts` names each layout never picked because an earlier one's tests are all among its own,
with that one.

**`resolve.ts`.** `resolveLayout` answers `{ layout, variant }`, and never changes the base. The variant is the one
pinned, else the first whose `when.if` holds; one with no rule is taken only when pinned, as a widget's is. Over the
base go:

- its overrides of each slot, by id (`SLOT_FIELDS`: `span`, `rows`, `fill`, `pin`, `widget`, `variant`, `hidden`);
- its overrides of a section's `style`, by the section's id (`SECTION_FIELDS`);
- hidden slots, left out;
- its `order`, sorting slots within each section, the rest after.

**`contextReader.ts`.** Called in a component's setup, it reads a path from the app's context through the kit's context
sources alone. Any other source reads nothing, and is never set up with no item. It reads again when the kit or the
context changes, and stops with the component.

**`validate.ts`.** Every problem is answered, none thrown, as `validateDefinition`'s are. Each is at the `section` (its
place), `slot` or `variant` it's about. It checks:

- its version (`../formats/layouts.ts`), its columns (1 to 24), its `widths`, and a copy's `template`;
- its sections: slots, a name, none twice, `repeat` true or a whole number, and `stack` true, on one that repeats;
- each slot: an id, none twice, and `validate/`'s checks;
- a pin in a repeating section, or an item pinned twice;
- a section and a slot by one name;
- its `match` and each variant's rule (`validate/rules.ts`). A rule reading anything but the app's context is refused,
  and a path the context doesn't declare is a warning;
- what each variant overrides or orders: a slot or section there is, and only fields it may change.

**`units.ts`.** `layoutToUnits(layout, base)` reads a layout as `../definitions/units.ts` reads a widget, so
`../definitions/threeWay.ts` compares and merges it. The layout is the root, its sections its children, and their slots
theirs. A slot's `span`, `rows` and `fill`, a section's `style`, the layout's `widths` and a variant's overrides are a
unit for each of their fields.

A section without an id is known by the base's slots it still holds, else by its place among the base's.
`layoutFromUnits` puts the layout back together, each variant's `order` keeping only the slots still there. Both are for
an editor (`./editing`).

**`templateMerge.ts`.** `compareLayoutWithTemplate(draft, layout)` and `mergeLayoutWithTemplate(kit, draft, layout,
picks)` run the three-way on a copy's base, the copy and its template layout now, as `compareWithTemplate` does for a
widget. Each is read at the version an editor writes. `mergeLayoutWithTemplate` answers `{ layout, unpicked, errors }`:
the merge rebased on the template's now, the clashes not yet picked, and what `validateLayout` finds that isn't a
warning.

**`Layout.vue`.** `<Layout>` draws the layout in the variant the app's context picks (`resolveLayout`, read by
`useContextReader`), with its items placed (`placeItems`, each read through `useItemReader`).

- It draws at the screen its own width is (`screenFor`, a `ResizeObserver` on its root), a desktop until it's measured.
- It's a grid of its `columns` (12). Each cell is its slot's `span` and `rows` at that breakpoint, and a full-width item
  is every column. Cells are packed into gaps unless the layout has full widths.
- A section that stacks is drawn as its columns where its slots sit side by side (`stackedOf`).
- Each item is drawn by its `<Widget>` (the slot's pinned widget, else the first that matches) in the variant its slot
  says (`variantIn`), or by its `item` slot, given them. With `showEmpty`, an empty slot draws through its `empty` slot.
- A section with a style draws its band behind its cells, on the layout's own columns (`subgrid`). The band is in its
  kit's theme, in the scheme its widgets draw in, set on its root as theirs is.
- Given a `library`, it places each item by its index's matches before its widget is loaded. It asks the library for
  each item's widget it hasn't got, and draws it when it arrives. `placing` places by a list given instead, and
  `definitions` draw.
- Its kit is its `kit`, else its library's, else `provideKit`'s, and its context likewise.
- It says its variant in a `variant` event.
