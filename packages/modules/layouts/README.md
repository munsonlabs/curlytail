<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/layouts.svg" width="176" height="176" alt="Curlytail Layouts">

# @curlytail/layouts

</div>

Layouts for Curlytail, a module of the studio: a library's Layouts page, `<LayoutEditor>`, and the layout as data.

In the docs: [The layout editor](https://curlytail-docs.pages.dev/studio-package/the-studio/layout-editor), and
[Layouts](https://curlytail-docs.pages.dev/core/concepts/layouts) for what one is.

| Entry      | What it is                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------------- |
| `./studio` | The module (`defineModule`): a library's Layouts page, the layout editor, and the `layouts` service |
| `.`        | `<LayoutEditor>`, the editor, and the model, with no Vue (`src/model/`)                             |

The app keeps the layout, loading and saving it, and `@curlytail/core` draws it (`<Layout>`). This module publishes
nothing: where a module does (the `releases` service), a changed layout is marked with Discard changes.

## Its places and service

Other modules reach it only through these:

| Place or service  | Where it is                      | What it's given                                               |
| ----------------- | -------------------------------- | ------------------------------------------------------------- |
| `layouts-ask`     | Above the Layouts page's cards   | `library`, `v-model:layouts`                                  |
| `layout-top`      | Beside the editor's width        | `library`, `layout`, `layouts`, `widgets`, `apply`, `compact` |
| `layout-trailing` | The editor's top right (Publish) | `library`, `beforePublish` (which saves), `compact`           |
| `layouts` service | Another module asking            | `true`: only that the layouts module is in the studio         |

`<LayoutEditor>`'s own slots are `leading`, `top` and `trailing`. `menu`, given `apply`, gives the page's commands for
the toolbar's ⋯ once `trailing` is `compact`, so a command drawn there while there's room is still there when there
isn't.

## Changing it

- **Every edit is pure.** It's given a layout and returns a new one, so a panel, a drag and a key make the same change
  and the editor keeps undo. One that can't be made (a slot that isn't there, a name that's taken, a section moved
  past either end, the last slot taken out) returns the same object it was given.
- A layout that passes `validateLayout` still does after any edit.
- **In a variant**, a slot's fields land in its `overrides` and its order in its `order`. A section's band lands in an
  override found by the section's id, and a section without one is given an id. Sections, slots added and removed,
  `match` and full widths are the base's, the same in every variant.
- **The canvas** is drawn smaller to fit what the docks leave without changing its width, so its breakpoint stays.
- A click picks a slot and never sets off the widget's action. The selection goes round the slot's own cell, never
  round a full-width item split out of it. A drag of its edges is one undo step when let go.
- A new layout is brought in through `admitLayout`, as anything from outside is, and saved before it's opened.

**Short of room**, the top bars fold a step at a time until they fit, never onto a second row:

1. the `top` slot is `compact`;
2. light or dark cycles;
3. the width is a menu;
4. Simple or Full and the page's theme go into ⋯;
5. `leading` and `trailing` are `compact`, and the name is shorter;
6. the width and light or dark are one menu;
7. undo and redo go into ⋯ (⌘Z and ⇧⌘Z still do them).
