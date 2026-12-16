# editor/src/canvas

`StudioCanvas.vue` draws the open widget with `<Widget>` as an app does, or what its slot draws, and is the studio's
`canvas`. While the studio's `pointer` is `select`, it hears a click in the capture phase, before any block:
`pickedNode.ts` finds the nearest element with a `data-node-id` (and the `data-widget` it's in), the click is stopped
there so no action runs, and that node is picked, its widget opened first when it isn't. The node under the pointer is
the studio's `hovered`. The picked node is framed by pegboard's `SelectionFrame`, found by its id wherever the widget
draws it. `sampleFor.ts`: the data to draw a widget with, the first sample its `match` takes (`matchDefinition`), else
the first, else nothing.
