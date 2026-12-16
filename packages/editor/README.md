# @curlytail/editor

A tiny editor for Curlytail widgets, as a component: the canvas, a block's props, the widget as JSON, what's wrong with
it, and undo.

## Entries

| Entry | What it is                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | `<CurlytailStudio>`, a kit's widgets to edit (`v-model:widgets`, `v-model:selected-id`), drawn with its `samples` (`v-model:samples`) for a reader of its `context`; `createStudio`, the state its parts and plugins share, `provideStudio` and `useStudio`; `<StudioCanvas>`, `<PropsPanel>` and `<JsonPanel>`, for an app laying out a page of its own around one state; and the types of a studio, its props and an edit |

Every part reads the one state and changes the widget only through `apply`, or the JSON through `edit`. The canvas
draws the open widget in one frame, on the sample picked of those its match takes, at the width picked (a pinned variant's, where its
rules hold), light, dark or the page's, zoomed about the pointer; or the sample it's on bent into edge cases, or at each
width, or light and dark. Who's reading is the app's `context`, its values set in a popover to see what that reader gets; in Try, a tap does
what it would for a reader, its guard asked first, and what the widget asks of the app is logged instead of run, the app's own
track never hearing it. In Select, a click picks the node of its `data-node-id` and runs no action, the props panel sets the picked block's props, and
the JSON panel applies each widget typed into it. Undo and redo follow both; the widgets it was given are never
changed. What's wrong with the open widget is listed under the JSON and counted in the toolbar, each issue picking
its node (and, under the JSON, showing it there). The widget's menu opens another, moves it earlier or later in the order they're
tried, or deletes it (undone from the toast that says so).

Its parts are drawn with [`@curlytail/pegboard`](../pegboard), on its tokens, light and dark: the app imports
`@curlytail/pegboard/style.css` once and wraps the page in its `BaseApp`. Laid out as pegboard's editor recipe is: a
floating `EditorPill` in the top corner, the canvas in a `StageFrame` whose tools pick its frames, width, scheme and
zoom, each frame a `CanvasFrame` and a `SelectionFrame` round the picked block, and the panels in [`@curlytail/pegboard/docks`](../pegboard/src/features/docks): docked down the side,
filling its height, each under a head that drags it to the other side, among another's tabs or (Props) floating by the
picked block, resized at their edges and remembered in the browser, and on a phone one at a time in a sheet.

## What plugins rely on

Everything a plugin, or a part drawn in the studio, may lean on, in one place (`useStudio()`); anything else may
change.

| Reads                                                                                  | Writes                                                                                |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `selected`, `selectedId`, `widgets`, `kit`, `props` (the studio's: `samples`…)         | `apply(edit)`: the open widget, with undo and the JSON following; `select(id)`        |
| `node` (the node picked), `selectedNode`, `hovered`, `pointer`, `canvas` (its element) | `node`, `pointer` (`'select'` or `'try'`)                                             |
| `variant`, `pinned` (the variant edits go to)                                          | `variant` (`'auto'`, `'base'` or a variant's id)                                      |
| `issues`, `shadowed`, `text`, `parseError`                                             | `edit(text)`: JSON typed, applied when it's a widget                                  |
| `shown(id)` (whether a panel's showing), `notify(title)`                               | `showPanel(id)`, `togglePanel(id)`, `showInJson(id)`                                  |
| `changed` (ids marked in the widget menu)                                              | `changed`, `setWidgets(list)`, `setSamples(list)`, `moveWidget(by)`, `removeWidget()` |

Names shared between packages: the panel ids `props` and `json`; `data-node-id`, the node of the widget being edited,
which the canvas picks by; `data-frame-focused` and `data-frame-variant`, the frame being edited and the variant each
draws.
