# editor/src/state

`createStudio.ts`: `createStudio(props, { emit, panels })`, the state every part and plugin reads, made from
`<CurlytailStudio>`'s props (or the same as options) and told back through `emit` as its `v-model`s. The open widget is
a document of jsonpad's (`useEditableDocument`): `apply` takes the next widget, or a function given a copy (`clone`) to
change, and `edit` takes JSON typed, applied whenever it parses and is a widget (`json/widgetProblem.ts` says why not,
in `parseError`), a burst of typing one undo step; `text` follows the widget, except while it's being typed. Widgets the
app passes in are taken as they are, with no undo step, and the open one stays open (undo forgotten only when it's
changed), else the first opens. `select` opens another with nothing picked and nothing to undo. `selected` and
`selectedNode` are worked out from ids, never stored. `pinned` is the variant `variant` names when the open widget has
it, or following (`'follow'`), the first the focused frame draws (`drawnIds`). The samples are a `v-model` (`useModel.ts`: shown at once, told to the app, replaced by what it passes later), and
how the canvas draws is `canvas/usePreview.ts`'s. `mode` is Simple or Full, remembered in this browser: Simple leaves out the panels marked `full` (Variants, Data, JSON, and a
plugin's so marked) and edits the base again. The panels are pegboard's docks (`useDocks`), kept in this browser, `shown`, `showPanel` and `togglePanel` theirs;
`showInJson` opens the JSON and selects a node's id in it, waiting for its editor to load. `provideStudio` shares a
studio with the parts below, and `useStudio` finds it.

| File               | What it is                                                                                                                                                                                                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createStudio.ts`  | The state, `provideStudio` and `useStudio`                                                                                                                                                                                                                                                                                 |
| `useIssues.ts`     | The open widget's issues, `validateDefinition`'s with components, with a warning first when an earlier widget takes all the same data (`shadowedWidgets`), so it's never picked                                                                                                                                            |
| `useLook.ts`       | The library's look and icon set, each a `v-model` (`useModel.ts`), `themeScope` (the library's or the open widget's own), and the kit drawn in them (`lookKit`)                                                                                                                                                            |
| `useModel.ts`      | A `v-model` kept here so a change shows at once, told to the app, and replaced by what the app passes later without telling it back                                                                                                                                                                                        |
| `useWidgetList.ts` | `moveWidget`, the open widget earlier or later in the order widgets are tried; `removeWidget`, which deletes it and opens its neighbour, the next or else the one before it; `addWidget`, one at the end, opened; and `importWidgets`, each taking the place of the one with its id, the rest at the end, the first opened |
