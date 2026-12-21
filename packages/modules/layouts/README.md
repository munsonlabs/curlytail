<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/layouts.svg" width="176" height="176" alt="Curlytail Layouts">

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

`./studio` is the module, as the deployed studio lists it. What each control does is in the docs:
[The layout editor](https://curlytail-docs.pages.dev/studio-package/the-studio/layout-editor).

- **Layouts** (`/libraries/<library>/layouts`) is a tab of every app's library, and of a webview's only when its page
  lays something out. A layout whose pages an earlier one's tests all take is marked Never used.
- **New layout** starts with a lead and the rest, brought in through `admitLayout` as anything from outside is, saved
  with `useLayouts`, then opened.
- **The editor** (`/layouts/<library>/<layout>`) is `<LayoutEditor>` on the layout, saved as it changes, drawn with the
  library's kit in its look, its samples, its drafts and its app's context.
- Where a module publishes (the `releases` service), a layout changed since what's live is marked, with Discard
  changes on its card and in the editor. This module publishes nothing.

- **Apply template** adds what the library hasn't got of its app's layouts, each copy knowing the template layout it
  came from (core's `copyFromTemplate`). A copy whose template layout a later build changed is marked Template updated,
  updated or reviewed with the editor's `TemplateReview`: [Template updates](https://curlytail-docs.pages.dev/studio-package/the-studio/template-updates).

A module's parts go at these places:

| Place             | Where it is                      | What it's given                                               |
| ----------------- | -------------------------------- | ------------------------------------------------------------- |
| `layouts-ask`     | Above the Layouts page's cards   | `library`, `v-model:layouts`                                  |
| `layout-top`      | Beside the editor's width        | `library`, `layout`, `layouts`, `widgets`, `apply`, `compact` |
| `layout-trailing` | The editor's top right (Publish) | `library`, `beforePublish` (which saves), `compact`           |

**`layouts`**, a service, is `{ LayoutCard, usedWhen }`, for another module's page that shows a library's layouts as
the Layouts page does.

- `LayoutCard` is a layout's card. It takes `layout`, `to`, `number`, `total`, `shadowedBy`, `changed`, `status` (where
  it stands against its template layout), and `editable` (false where it's only shown). Its `actions` slot goes in its
  foot.
- `usedWhen` says which pages a layout is for, in a line.

## The editor

What it shows and its keys are in the docs: [The layout editor](https://curlytail-docs.pages.dev/studio-package/the-studio/layout-editor).
How it's built:

- **The canvas** is one dotted stage in a `CanvasFrame` at the width picked (a phone's to start, on a phone). It's drawn
  smaller to fit what the docks leave without changing its width, so its breakpoint stays.
- The variant's hint is pinned under the bars, and the frame is kept clear of it.
- A click picks a slot and never sets off the widget's action. Pegboard's `SelectionFrame` goes round the slot's own
  cell, never round a full-width item split out of it. A drag of its edges is one undo step when let go.
- **A slot's popover** is beside the slot, or under it where there's no room beside; on a phone, a sheet from the bottom.
- **The panels** dock as the widget editor's do (`@curlytail/pegboard/docks`, its `DockLayout`), remembered in this
  browser. With under 520px of canvas beside them they float over it, and on a phone they come up one at a time.
- **Insert** is pegboard's `InsertPanel`. A widget dropped on a slot sets its `fill.widgets`, and a variant's filter
  sets `only`.
- **Slots** holds Used when… (`IfField`s over the kit's context sources and `contextValues`), Full width (`widths`) and
  each section with its band (pegboard's `LightDarkField` for each colour).
- **The JSON** is applied whenever it parses, keeping its id. **The issues** are what `validateLayout` finds.
- **Variants** are picked from the bottom bar: Automatic, the base, or one pinned, which edits go to the overrides of.

**Short of room**, the top bars fold a step at a time until they fit, never onto a second row:

1. the `top` slot is `compact`;
2. light or dark cycles;
3. the width is a menu;
4. Simple or Full and the page's theme go into ⋯;
5. `leading` and `trailing` are `compact`, and the name is shorter;
6. the width and light or dark are one menu;
7. undo and redo go into ⋯ (⌘Z and ⇧⌘Z still do them).

## Its edits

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
