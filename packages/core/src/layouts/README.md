# core/src/layouts

A layout places a page's items on a grid of sections and slots, as a widget draws one item. `Layout.vue` draws one;
what it draws by, `placeItems` first, is plain TypeScript with no Vue. For a user:
[Layouts](https://curlytail-docs.pages.dev/core/concepts/layouts).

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

## Changing it

- **A layout reads the app's context, never an item.** Its rules read only the kit's context sources
  (`contextReader.ts`), so an item's source is never set up with none, and `validate/rules.ts` refuses any other path.
- **Each item goes once** (`place.ts`). A repeating section takes items in their order and a slot stops at the first
  that doesn't suit it, so a page appended later is placed after every item before it. One that doesn't repeat takes
  from all that's left.
- **An item's sources are set up once while it's among the items** (`itemReader.ts`). New items, a new kit or context
  set them all up afresh and stop the ones before, so a feed fetched again doesn't keep every earlier item's.
- A `full` item isn't counted in its slot's `take`, and its slot is split around it into numbered `part`s.
- **`stack` is no feature.** An older Curlytail ignores it and draws the passes, which still places every item right
  (`../formats`). Where slots don't sit side by side, a phone, it's drawn pass by pass.
- `bandStyle` keeps only `BAND_PROPERTIES`, each a value that loads nothing. A band is drawn on the layout's own
  columns (`subgrid`), in the kit's theme and the scheme its widgets draw in.
- `resolveLayout` never changes the base. A variant with no rule is taken only when pinned, as a widget's is, and may
  change only `SLOT_FIELDS` and `SECTION_FIELDS`.
- `units.ts` reads a layout as `../definitions/template/units.ts` reads a widget, so one three-way engine compares and merges
  both. A section without an id is known by the base's slots it still holds, else its place.
- `<Layout>` draws as a desktop until it's measured. Cells are packed into gaps unless the layout has full widths.
  Given a `library`, it places items by the index's matches before their widgets are loaded, never by a component's,
  and loads the widget the index picks for each. A slot that pins a widget loads that one and draws nothing until it
  arrives.
