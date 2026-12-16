# editor/src/canvas

`StudioCanvas.vue` is the studio's `canvas`: the open widget drawn with `<Widget>` as an app does, in a frame for each
of `studio.frames`, side by side in a row, each pegboard's `CanvasFrame` (its tag naming it, its width and its scheme,
the focused one drawn out, a quieter one's label focusing it), marked `data-frame-focused` and `data-frame-variant`
(the variant pinned, else the one its rules drew, which the widget says); or what its slot draws instead. No widget, or
no sample its match takes, is said in a `BaseEmpty`, the second with a button adding a sample it takes
(`sampleFromMatch.ts`, made from its tests). Zoomed by pegboard's `useCanvasView` (⌘ and the wheel, or a pinch, about
the point under the pointer, with room all round to scroll into; Space and drag to pan), its dots following the zoom;
any other change of widget, frames or zoom brings the frames back to the middle. On a phone it opens zoomed out, one
frame across the screen. While the studio's `pointer` is `select`, it hears a click in the capture phase, before any block: `pickedNode.ts` finds the nearest element with a
`data-node-id` (and the `data-widget` it's in), the click is stopped there so no action runs, and that node is picked,
its widget opened first when it isn't. The node under the pointer is the studio's `hovered`; the picked one is framed
by pegboard's `SelectionFrame`, wherever the widget draws it.

| File                 | What it is                                                                                                                                                                                                              |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `usePreview.ts`      | Part of the state: the samples the open widget takes (a component any), the one focused, the width, the scheme (`auto` the page's), what the frames show (`frameMode`), the variant each drew, and pegboard's `useZoom` |
| `previewFrames.ts`   | The frames: one per sample taken, or the focused sample's edge cases, or it at each width, or light and dark; each the preview as it is with its one setting changed, the one like it focused                           |
| `edgeCases.ts`       | A sample bent as real data is: words three times as long, fields missing, lists empty; what the match tests and the id kept, links and dates too, and a case changing nothing left out                                  |
| `variantWidth.ts`    | The width a pinned variant draws at: the one picked where its width rules hold, else the nearest of the canvas's where they do, else the nearest edge of what they allow                                                |
| `options.ts`         | The canvas's widths (one for each of a widget's sizes), its schemes (Page, Light, Dark) and its frame modes                                                                                                             |
| `describeSample.ts`  | A sample's name on its frame: its title, name or id, else its place                                                                                                                                                     |
| `sampleFromMatch.ts` | A sample a widget's match takes, made from its tests                                                                                                                                                                    |
| `pickedNode.ts`      | The node a click landed on, and the widget it's in                                                                                                                                                                      |
