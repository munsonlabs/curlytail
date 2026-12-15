# editor/src/canvas

`StudioCanvas.vue` draws the open widget with `<Widget>` as an app does, or what its slot draws. It hears a click in
the capture phase, before any block: `pickedNode.ts` finds the nearest element with a `data-node-id` (and the
`data-widget` it's in), the click is stopped there so no action runs, and that node is picked, its widget opened first
when it isn't. The picked node is framed by pegboard's `SelectionFrame`, found by its id wherever the widget draws it.
`sampleFor.ts`: the data to draw a widget with, the first sample its `match` takes (`matchDefinition`), else the
first, else nothing.
