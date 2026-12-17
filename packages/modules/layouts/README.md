# @curlytail/layouts

Layouts for Curlytail, a module of the studio: `<LayoutEditor>`, a layout's sections and slots edited on the canvas,
and the layout as data, edited by pure, variant-aware functions. The app keeps the layout, loading and saving it;
`@curlytail/core` draws it (`<Layout>`).

## Entries

| Entry | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | `<LayoutEditor>`, the editor; and the model, no Vue: slots added, removed, renamed and their fields set (`addSlot`, `removeSlot`, `renameSlot`, `setSlotField`, `setAt` for a size at one breakpoint), as a variant draws them (`effectiveSlot`, `isOverridden`); their order and section (`orderIn`, `moveSlot`, `moveToSection`, `moveSection`); sections added, repeated and their band set (`addSection`, `setRepeat`, `sectionStyle`, `setSectionStyle`, `removeSectionStyle`); variants (`addVariant`, `patchVariant`, `removeVariant`); which pages it's for and its full widths (`withMatchTest`, `setFullWidth`); the widgets a slot takes the items of (`addFillWidget`, `setFillOnly`, `removeFillWidget`, `fillWidgetsOf`, `fillWidgetLabel`); and what a band is offered (`bandColours`, `textColours`, `swatchOf`, `PADDINGS`, `CORNERS`, `stepOf`) |

```vue
<LayoutEditor v-model:layout="layout" :kit="kit" :samples="samples" :definitions="widgets" :context="context">
  <template #leading="{ compact }"><!-- top left, before its name: back to your layouts, say --></template>
  <template #top="{ layout, apply, compact }"><!-- beside the width: Ask AI, say, changing it with apply --></template>
  <template #trailing="{ layout, apply, compact }"><!-- top right, after undo and redo: Publish, say --></template>
</LayoutEditor>
```

## The editor

- **The canvas** draws the layout with real widgets on the samples, over its columns, in a `CanvasFrame` at the
  width picked (a phone's to start, on a phone), light, dark or the page's, drawn smaller to fit without changing its width (so its breakpoint stays).
  A click picks a slot (never the widget's action), pegboard's `SelectionFrame` round its own cell, never a
  full-width item split out of it; the slot pointed at is outlined. The picked slot's edges drag to its columns and
  rows (or, focused, the arrow keys step them), live, one undo step when let go; a slot dragged onto another goes
  before or after it in its section, a line showing which. A repeating section's passes after the first are faded.
- **A slot's popover**, beside it, or under it where there's no room beside (on a phone, a sheet from the bottom): its id to rename, hide and delete; its size on
  this screen, left empty to take the size below, which it shows; how many items it takes, and the widgets it takes the
  items of, each with how many of the samples it takes, its filter (only the items its variant suits) and a way to take
  it off. Full adds pinning one item, rules the items it takes must hold (`MatchFields`), and a widget and variant to
  draw each item with. In a variant, what's changed there is marked, with a reset.
- **The bars**, the widget editor's: top left the `leading` slot and the layout's name; top centre the width (a phone,
  a tablet, a desktop) and light or dark, then the `top` slot; top right Simple or Full (remembered in this browser),
  undo and redo, the page's theme and the `trailing` slot. Under them, in Full, which variant draws and why, with Edit
  and Back to base. Along the bottom, in Full, which variant draws (Automatic, the base, or one pinned to edit its
  overrides) and who's reading (the app's `context`, changed here alone; an app that gives none draws with none), then a button for each panel.
- **Short of room**, the top bars fold a step at a time until they fit, never onto a second row: 1 the `top` slot is
  `compact`, 2 light or dark cycles, 3 the width is a menu, 4 Simple or Full and the page's theme go into ⋯, 5
  `leading` and `trailing` are `compact` and the name shorter, 6 the width and light or dark are one menu, 7 undo and
  redo go into ⋯ (⌘Z and ⇧⌘Z still do them).
- **The panels** dock as the widget editor's (`@curlytail/pegboard/docks`), remembered in this browser: the JSON (Full's,
  `J`), applied whenever it parses and keeping its id, each problem `validateLayout` finds underlined at its slot. With
  under 520px of canvas beside them they float over it; on a phone they come up one at a time in a sheet.
- **Keys**: ⌘Z and ⇧⌘Z undo and redo, across the canvas, the popover and the JSON; Delete takes the selected slot out
  (in the base), and Escape lets it go.

Every edit is given a layout and returns a new one, never changing what it was given, so a panel, a drag and a key make
the same change and the editor keeps undo. One that can't be made returns the layout it was given, the same object: a
slot that isn't there, a name that's taken, a section moved past either end, or the last slot taken out. A layout that
passes `validateLayout` still does after any edit.

**In a variant** (its id given), a slot's fields land in the variant's `overrides`, its order in the variant's `order`,
and a section's band in an override found by the section's id, which a section without one is given. Sections, slots
added and removed, which pages it's for and its full widths are the base's, the same in every variant.
