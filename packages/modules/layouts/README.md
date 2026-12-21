<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/layouts.svg" width="176" height="176" alt="Curlytail Layouts">

# @curlytail/layouts

</div>

Layouts for Curlytail, a module of the studio. It has `<LayoutEditor>`, which edits a layout's sections and slots on
the canvas, and the layout as data, edited by pure, variant-aware functions. The app keeps the layout, loading and
saving it. `@curlytail/core` draws it (`<Layout>`).

## Entries

| Entry      | What it is                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------- |
| `./studio` | The module (`defineModule`): a library's Layouts page, the layout editor, and the `layouts` service |
| `.`        | `<LayoutEditor>`, the editor, and the model, with no Vue                                            |

`./studio`'s `layouts` service (`LayoutCard`, `usedWhen`) is for another module's page that shows a library's layouts.

The model in `.`:

| What it edits                         | Its functions                                                                                   |
| ------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Slots added, removed, renamed and set | `addSlot`, `removeSlot`, `renameSlot`, `setSlotField`, and `setAt` for a size at one breakpoint |
| A slot as a variant draws it          | `effectiveSlot`, `isOverridden`                                                                 |
| Slots' order and section              | `orderIn`, `moveSlot`, `moveToSection`, `moveSection`                                           |
| Sections, repeated, and their band    | `addSection`, `setRepeat`, `sectionStyle`, `setSectionStyle`, `removeSectionStyle`              |
| Variants                              | `addVariant`, `patchVariant`, `removeVariant`                                                   |
| Which pages it's for, its full widths | `withMatchTest`, `setFullWidth`                                                                 |
| The widgets a slot takes the items of | `addFillWidget`, `setFillOnly`, `removeFillWidget`, `fillWidgetsOf`, `fillWidgetLabel`          |
| What a band is offered                | `bandColours`, `textColours`, `swatchOf`, `CORNERS`, `stepOf`                                   |

```vue
<LayoutEditor v-model:layout="layout" :kit="kit" :samples="samples" :definitions="widgets" :context="context" :menu="(apply) => []">
  <template #leading="{ compact }"><!-- top left, before its name: back to your layouts, say --></template>
  <template #top="{ layout, apply, compact }"><!-- beside the width: Ask AI, say, changing it with apply --></template>
  <template #trailing="{ layout, apply, compact }"><!-- top right, after undo and redo: Publish, say --></template>
</LayoutEditor>
```

`menu`, given `apply`, gives the page's own commands for the toolbar's ⋯ once `trailing` is `compact`. So a command the
page draws there while there's room is still there when there isn't.

## In the studio

`./studio` is the module, as the deployed studio lists it.

**Layouts** (`/libraries/<library>/layouts`) is a tab of every app's library. It's a tab of a webview's library only
when its page lays something out.

- Each layout is a card, its slots drawn small, its name opening it. It says which pages it's for in words, and how many
  variants it has.
- With more than one layout, each card has its number in the order they're tried, with Try it earlier and Try it later.
  A page is drawn with the first layout whose match holds. So a layout that never would be (an earlier one's tests are
  all among its own) is marked Never used, saying which layout takes its pages.
- Delete asks twice.
- Where a module publishes layouts (the `releases` service), a layout changed since what's live is marked so.
  **Discard changes** (asking twice) puts it back to how it's live.
- **New layout** names one. Its id follows its name, and is refused in a sentence when it's taken. It starts with a
  lead and the rest, brought in through `admitLayout` as anything from outside is, saved with `useLayouts`, then
  opened.
- **Apply template** adds what the library hasn't got of its app's layouts, each copy knowing the template layout it
  came from (core's `copyFromTemplate`). A library started from the template gets its layouts that way too.
- A copy whose template layout a later build of the app has changed is marked **Template updated** on its card. Left
  as it was, **Update** makes it the template's in a click, with Undo. Edited since, **Review** shows what the template
  and the library each changed, sections, slots, widths and variants alike, with the clashes to pick. It's the
  editor's `TemplateReview`, as a widget's is. **Take the template's**, **Keep mine** or **Merge** saves it on the
  template's now, with Undo. A copy whose template layout is gone says so. The library's overview counts these with
  its widgets' and look's, and opens them too.
- A module's `layouts-ask` part goes above the cards (asking the AI for a layout, say). It's given `library` and
  `v-model:layouts`.

**The editor** (`/layouts/<library>/<layout>`) fills the window. It's `<LayoutEditor>` on the layout, saved as it
changes, drawn with the library's kit in its look, its samples, its drafts and its app's context.

- The mark top left goes back to every layout.
- A module's `layout-top` part goes beside the width. It's given `library`, `layout`, `layouts`, `widgets`, `apply` and
  `compact`.
- A module's `layout-trailing` part goes top right: Publish, when the module that publishes is there. It's given
  `library`, `beforePublish` (which saves) and `compact`.
- Where a module publishes (the `releases` service), a layout changed since what's live has **Discard changes** there
  too (in ⋯ when short of room). It's an edit like any other, so undo brings the changes back.

This module publishes nothing.

**`layouts`**, a service, is `{ LayoutCard, usedWhen }`, for another module's page that shows a library's layouts as
the Layouts page does.

- `LayoutCard` is a layout's card. It takes `layout`, `to`, `number`, `total`, `shadowedBy`, `changed`, `status` (where
  it stands against its template layout), and `editable` (false where it's only shown). Its `actions` slot goes in its
  foot.
- `usedWhen` says which pages a layout is for, in a line.

## The editor

**The canvas** is the whole window under the panels and bars: one dotted stage, all of it scrolling.

- It draws the layout with real widgets on the samples, each on a card, over its columns.
- It's in a `CanvasFrame` at the width picked (a phone's to start, on a phone), and light, dark or the page's. It's
  drawn smaller to fit what the docks leave, without changing its width, so its breakpoint stays.
- The variant's hint is pinned under the bars, and the frame is kept clear of it.
- A click picks a slot, and never sets off the widget's action. Pegboard's `SelectionFrame` goes round the slot's own
  cell, never round a full-width item split out of it. The slot pointed at is outlined.
- The picked slot's edges drag to its columns and rows, live, as one undo step when let go. Focused, the arrow keys
  step them.
- A slot dragged onto another goes before or after it in its section, and a line shows which.
- A repeating section's first pass is marked “↻ repeats”, and its passes after it are faded.

**A slot's popover** is beside the slot, or under it where there's no room beside. On a phone, it's a sheet from the
bottom. It has:

- the slot's id to rename, and hide and delete;
- its size on this screen. Left empty, it takes the size below, which it shows;
- how many items it takes;
- the widgets it takes the items of. Each shows how many of the samples it takes, its filter (only the items its
  variant suits), and a way to take it off.

Full adds pinning one item, rules the items it takes must hold (`MatchFields`), and a widget and variant to draw each
item with. In a variant, what's changed there is marked, with a reset.

**The bars** are the widget editor's.

- Top left: the `leading` slot and the layout's name.
- Top centre: the width (a phone, a tablet, a desktop) and light or dark, then the `top` slot.
- Top right: Simple or Full (remembered in this browser), undo and redo, the page's theme and the `trailing` slot.
- Under them, in Full: which variant draws and why, with Edit and Back to base.
- Along the bottom, in Full: which variant draws (Automatic, the base, or one pinned to edit its overrides), and who's
  reading. Who's reading is the app's `context`, changed here alone; an app that gives none draws with none. Then
  there's a button for each panel.

**Short of room**, the top bars fold a step at a time until they fit, never onto a second row:

1. the `top` slot is `compact`;
2. light or dark cycles;
3. the width is a menu;
4. Simple or Full and the page's theme go into ⋯;
5. `leading` and `trailing` are `compact`, and the name is shorter;
6. the width and light or dark are one menu;
7. undo and redo go into ⋯ (⌘Z and ⇧⌘Z still do them).

**The panels** dock as the widget editor's do (`@curlytail/pegboard/docks`, laid out by its `DockLayout`), remembered
in this browser. A side grows out of the button that opens it and back into it. A panel is dragged as its icon and
label. Insert (`I`) and Slots (`S`) are tabs on the left, and the JSON (Full's, `J`) is on the right. With under 520px
of canvas beside them they float over it. On a phone they come up one at a time in a sheet.

- **Insert** is pegboard's `InsertPanel`: Any item, then each widget, By its rules and each of its variants. They're
  found by the widget's name or the variant's.
  - Dragged onto a slot (outlined as it's over one), or clicked with one picked, the slot takes the items that widget
    draws, in that variant (`fill.widgets`).
  - Several on one slot are any of them. One added again changes its variant. Any item takes any item again.
  - In the slot's popover, a variant whose rule reads the item has a filter. On, the slot takes only the items that
    variant suits (`only`). Off, it takes every item its widget draws, drawn that way.
- **Slots**, from the top:
  - In Full, first **Used when…**: which pages the layout is for. Each rule is an `IfField` over the kit's context
    sources, the app's (`contextValues`), and all of them must hold.
  - Then **Full width**: the widgets whose items take a row of their own wherever they fall (`widths`). It's folded away
    to start, as it lists every widget.
  - Then each section: once or repeating (∞ or a number of times), moved up and down, with a slot added to it, and its
    **band**. In a variant, the variant's band is over the section's own.
  - Under each section are its slots in the variant's order. Each shows its size on this screen and what fills it, and
    can be picked to edit, or moved up, down or to another section.
  - \+ in its head adds a section. Last come the issues.
- **A band** is a background and a text colour from the theme, those made to go behind things first. Each is one colour
  or a `light-dark()` pair (pegboard's `LightDarkField`). Padding and corners go in steps.
- **The JSON** is applied whenever it parses, keeping its id. Each problem is underlined at its slot, and the issues are
  under it.
- **The issues** are what `validateLayout` finds as the layout changes. Each picks its slot.

**Variants**, in Full, from the bottom bar, say which draws: Automatic (the reader's context picks), the base, or one
pinned, which edits then go to the overrides of. Each variant has its name, its rule (`IfField`, the app's context) and
Delete. Add a variant pins the new one.

**Keys.** ⌘Z and ⇧⌘Z undo and redo, across the canvas, the popover and the JSON. Delete takes the selected slot out (in
the base), and Escape lets it go.

Every edit is given a layout and returns a new one, never changing what it was given. So a panel, a drag and a key make
the same change, and the editor keeps undo. An edit that can't be made returns the layout it was given, the same object:

- a slot that isn't there;
- a name that's taken;
- a section moved past either end;
- the last slot taken out.

A layout that passes `validateLayout` still does after any edit.

**In a variant** (its id given), a slot's fields land in the variant's `overrides`, and its order in the variant's
`order`. A section's band lands in an override found by the section's id, and a section without an id is given one.
Sections, slots added and removed, which pages it's for and its full widths are the base's, the same in every variant.
