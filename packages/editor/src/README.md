# editor/src

`index.ts` is the entry; `CurlytailStudio.vue` makes the state, shares it with its parts and lays them out as
pegboard's editor recipe does: a pill in the top corner to open a widget, undo and show or hide each panel, the canvas
on its stage, and the panels (Props, Issues and JSON) in pegboard's docks, `useDocks` keeping where each is: `DockSide`
down the side, each in a `DockGroup` whose head names it (the Issues' counted by `json/IssuesCount.vue`), Props in a
`DockFloating` by the picked block when floated, `DockDropZones` while one's dragged, and on a phone `DockSheet`.
`editorIcons.ts` adds the Lucide icons the parts draw that pegboard doesn't bundle. Each folder is one part, with its
own README.

| Folder    | What it holds                                                                |
| --------- | ---------------------------------------------------------------------------- |
| `types/`  | A studio, its options and an edit: the shapes every part shares              |
| `state/`  | `createStudio`: the open widget and node, `apply`, undo and redo, the issues |
| `canvas/` | The open widget drawn with a sample, a click on it picking a node            |
| `props/`  | The picked block's props, a field for each its spec has                      |
| `json/`   | The open widget as JSON to type into, and what's wrong with it               |
