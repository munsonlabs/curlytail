# editor/src

`index.ts` is the entry; `CurlytailStudio.vue` makes the state, shares it with its parts and lays them out as
pegboard's editor recipe does: a pill in the top corner to open a widget, undo, count its issues (`json/IssuesButton.vue`) and show or hide each panel, the canvas
on its stage, with Select or Try, who's reading and the actions log under it, and the panels (Props and JSON) in pegboard's docks, the studio's `docks` keeping where each is: `DockSide` down the side,
each in a `DockGroup` whose head names it, Props in a `DockFloating` by the picked block when floated, `DockDropZones`
while one's dragged, and on a phone `DockSheet`. The widget's name opens its menu: another widget, Move earlier and
later, and Delete, said in a toast that undoes it.
`editorIcons.ts` adds the Lucide icons the parts draw that pegboard doesn't bundle. Each folder is one part, with its
own README.

| Folder    | What it holds                                                                                                           |
| --------- | ----------------------------------------------------------------------------------------------------------------------- |
| `types/`  | A studio, its options and an edit: the shapes every part shares                                                         |
| `state/`  | `createStudio`: the open widget and node, `apply` and `edit`, undo and redo, the issues, the panels, the widgets' order |
| `canvas/` | The open widget drawn on a sample it takes, or several frames side by side, zoomed, a click on it picking a node        |
| `props/`  | The picked block's props, a field for each its spec has                                                                 |
| `json/`   | The open widget as JSON to type into, and what's wrong with it, under it and in the toolbar                             |
