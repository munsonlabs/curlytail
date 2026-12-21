<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/layouts.svg" width="176" height="176" alt="Curlytail Layouts">

# @curlytail/layouts

</div>

Layouts for Curlytail, a module of the studio: `<LayoutEditor>`, a layout's sections and slots edited on the canvas,
and the layout as data, edited by pure, variant-aware functions. The app keeps the layout, loading and saving it;
`@curlytail/core` draws it (`<Layout>`).

## Entries

| Entry      | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `./studio` | The module (`defineModule`): a library's Layouts page and the layout editor on one of its layouts, and `layouts`, a service (`LayoutCard`, `usedWhen`) for another module's page that shows a library's layouts                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `.`        | `<LayoutEditor>`, the editor; and the model, no Vue: slots added, removed, renamed and their fields set (`addSlot`, `removeSlot`, `renameSlot`, `setSlotField`, `setAt` for a size at one breakpoint), as a variant draws them (`effectiveSlot`, `isOverridden`); their order and section (`orderIn`, `moveSlot`, `moveToSection`, `moveSection`); sections added, repeated and their band set (`addSection`, `setRepeat`, `sectionStyle`, `setSectionStyle`, `removeSectionStyle`); variants (`addVariant`, `patchVariant`, `removeVariant`); which pages it's for and its full widths (`withMatchTest`, `setFullWidth`); the widgets a slot takes the items of (`addFillWidget`, `setFillOnly`, `removeFillWidget`, `fillWidgetsOf`, `fillWidgetLabel`); and what a band is offered (`bandColours`, `textColours`, `swatchOf`, `PADDINGS`, `CORNERS`, `stepOf`) |

```vue
<LayoutEditor v-model:layout="layout" :kit="kit" :samples="samples" :definitions="widgets" :context="context" :menu="(apply) => []">
  <template #leading="{ compact }"><!-- top left, before its name: back to your layouts, say --></template>
  <template #top="{ layout, apply, compact }"><!-- beside the width: Ask AI, say, changing it with apply --></template>
  <template #trailing="{ layout, apply, compact }"><!-- top right, after undo and redo: Publish, say --></template>
</LayoutEditor>
```

`menu`, given `apply`, is the page's own commands in the toolbar's ⋯ once `trailing` is `compact`, so one the page draws
there while there's room is still there when there isn't.

## In the studio

`./studio` is the module, as the deployed studio lists it:

- **Layouts**, a tab of every app's library, and of a webview's only when its page lays something out
  (`/libraries/<library>/layouts`): each layout a card, its slots drawn small, its
  name opening it, which pages it's for in words, how many variants it has, and, with more than one, its number in the
  order they're tried, Try it earlier and Try it later. A page is drawn with the first layout whose match holds, so one
  that never would be, an earlier one's tests all among its own, is marked Never used, saying which takes its pages.
  Delete asks twice. Where a module publishes layouts (the `releases` service), one changed since what's live is
  marked so, and **Discard changes** (asking twice) puts it back to how it's live. **New layout** names one, its id following its name and refused in a sentence when it's taken; a
  lead and the rest, brought in through `admitLayout` as anything from outside is, saved with `useLayouts`, then
  opened. **Apply template** adds what the library hasn't got of its app's layouts. A module's `layouts-ask` part, given
  `library` and `v-model:layouts`, goes above the cards (asking the AI for one, say).
- **The editor** (`/layouts/<library>/<layout>`, filling the window): `<LayoutEditor>` on the layout, saved as it
  changes, drawn with the library's kit in its look, its samples, its drafts and its app's context. The mark top left
  goes back to every layout; a module's `layout-top` part goes beside the width (given `library`, `layout`, `layouts`,
  `widgets`, `apply` and `compact`), and `layout-trailing` top right (given `library`, `beforePublish`, which saves,
  and `compact`): Publish, when the module that publishes is there. Where it does (the `releases` service), a layout
  changed since what's live has **Discard changes** there too (in ⋯ short of room), an edit like any other, so undo brings
  the changes back.
  This module publishes nothing.
- **`layouts`**, a service, `{ LayoutCard, usedWhen }`: a layout's card (`layout`, `to`, `number`, `total`,
  `shadowedBy`, `changed`, and `editable` false where it's only shown) and which pages one is for in a line, for another module's
  page that shows a library's layouts as the Layouts page does.

## The editor

- **The canvas** is the whole window under the panels and bars, the one dotted stage, all of it scrolling; it draws the
  layout with real widgets on the samples, each on a card, over its columns, in a `CanvasFrame` at the
  width picked (a phone's to start, on a phone), light, dark or the page's, drawn smaller to fit what the docks leave without changing its width (so its breakpoint stays).
  The variant's hint is pinned under the bars, the frame clear of it.
  A click picks a slot (never the widget's action), pegboard's `SelectionFrame` round its own cell, never a
  full-width item split out of it; the slot pointed at is outlined. The picked slot's edges drag to its columns and
  rows (or, focused, the arrow keys step them), live, one undo step when let go; a slot dragged onto another goes
  before or after it in its section, a line showing which. A repeating section's first pass is marked “↻ repeats”, its passes after it faded.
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
- **The panels** dock as the widget editor's (`@curlytail/pegboard/docks`, laid out by its `DockLayout`), remembered in this browser, a side growing out of
  the button that opens it and back into it, a panel dragged as its icon and label: Insert (`I`)
  and Slots (`S`) as tabs on the left, the JSON (Full's, `J`) on the right. With under 520px of canvas beside them they
  float over it; on a phone they come up one at a time in a sheet.
  - **Insert** is pegboard's `InsertPanel`: Any item, then each widget, By its rules and each of its variants, found by
    the widget's name or the variant's. Dragged onto a slot (outlined as it's over one), or clicked with one picked,
    the slot takes the items that widget draws, in that variant (`fill.widgets`); several on one slot are any of them,
    one added again changes its variant, and Any item takes any item again. In the slot's popover, a variant whose rule
    reads the item has a filter: on, the slot takes only the items that variant suits (`only`); off, every item its
    widget draws, drawn that way.
  - **Slots**: in Full, first **Used when…**, which pages the layout is for, each rule an `IfField` over the kit's
    context sources, the app's (`contextValues`), all of which must hold; then **Full width**, folded away
    to start as it lists every widget, the widgets whose items take a row of their own wherever they fall (`widths`);
    then each section, once or repeating (∞ or a number of times), moved up and down, a slot added to it, and its
    **band**: a background and a text colour from the theme (those made to go behind things first), each one colour or
    a `light-dark()` pair (pegboard's `LightDarkField`), padding and corners in steps; in a variant, the variant's over
    the section's own. Under it its slots in the variant's order, each its size on this screen and what fills it, picked
    to edit, moved up, down or to another section. + in its head adds a section. Last, the issues.
  - **The JSON**, applied whenever it parses and keeping its id, each problem underlined at its slot, and the issues.
  - **The issues**, what `validateLayout` finds as the layout changes, each picking its slot.
- **Variants**, in Full, from the bottom bar: which draws (Automatic, the reader's context picking; the base; or one
  pinned, whose overrides edits then go to), and each variant's name, its rule (`IfField`, the app's context) and
  Delete; Add a variant pins the new one.
- **Keys**: ⌘Z and ⇧⌘Z undo and redo, across the canvas, the popover and the JSON; Delete takes the selected slot out
  (in the base), and Escape lets it go.

Every edit is given a layout and returns a new one, never changing what it was given, so a panel, a drag and a key make
the same change and the editor keeps undo. One that can't be made returns the layout it was given, the same object: a
slot that isn't there, a name that's taken, a section moved past either end, or the last slot taken out. A layout that
passes `validateLayout` still does after any edit.

**In a variant** (its id given), a slot's fields land in the variant's `overrides`, its order in the variant's `order`,
and a section's band in an override found by the section's id, which a section without one is given. Sections, slots
added and removed, which pages it's for and its full widths are the base's, the same in every variant.
