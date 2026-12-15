# @curlytail/editor

A tiny editor for Curlytail widgets, as a component: the canvas, a block's props, the widget as JSON, what's wrong with
it, and undo.

## Entries

| Entry | What it is                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | `<CurlytailStudio>`, a kit's widgets to edit, drawn with its `samples`, each edit handed back as `update:widgets`; `createStudio`, the state its parts share, where the open widget changes only through `apply`, so undo, redo and the JSON follow; `provideStudio`, `<StudioCanvas>`, `<PropsPanel>` and `<JsonPanel>`, for an app laying out a page of its own around one state; and the types of a studio, its options and an edit |

Every part reads the one state and changes the widget only through `apply`: a click on the canvas picks the node of its
`data-node-id` and runs no action, the props panel sets the picked block's props, and the JSON panel applies each
widget typed into it. `apply` changes a copy and keeps the widget it replaced, so `undo` brings it back and `redo` takes
it again; the widgets it was given are never changed.

Its parts are drawn with [`@curlytail/pegboard`](../pegboard), on its tokens, light and dark: the app imports
`@curlytail/pegboard/style.css` once and wraps the page in its `BaseApp`. Laid out as pegboard's editor recipe is: a
floating `EditorPill` in the top corner, the canvas on a `StageFrame`'s dotted stage with a `SelectionFrame` round the
picked block, and the panels in [`@curlytail/pegboard/docks`](../pegboard/src/features/docks): docked down the side,
filling its height, each under a head that drags it to the other side, among another's tabs or (Props) floating by the
picked block, resized at their edges and remembered in the browser, and on a phone one at a time in a sheet.
