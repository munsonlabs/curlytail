# editor/src/canvas

`EditorCanvas.vue` is the editor's `canvas`. It's the whole window under the panels and bars, the one dotted stage,
and the one that scrolls. The open widget is drawn on it with `<Widget>`, as an app does, but for a region nobody
filled, which it shows as a dashed place to drop where a reader sees nothing.

| File                 | What it is                                                                                                       |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `EditorCanvas.vue`   | The canvas: the open widget in its frames, zoomed and panned, a click trying it or picking a node                |
| `usePreview.ts`      | Part of the state: the samples, the width, the scheme, what the frames show, and the zoom                        |
| `previewFrames.ts`   | The frames, each named: one, or one for each sample, edge case, width, scheme or variant                         |
| `edgeCases.ts`       | A sample bent as real data is: words three times as long, fields missing, lists empty                            |
| `FrameEdges.vue`     | The focused frame's width handles, beside each edge                                                              |
| `resizedWidth.ts`    | A dragged width in whole pixels, snapped onto a size's edge or a preset                                          |
| `variantWidth.ts`    | The width a pinned variant draws at                                                                              |
| `options.ts`         | The canvas's widths, its schemes (Page, Light, Dark) and its frame modes                                         |
| `describeSample.ts`  | A sample's name on its frame: its title, name or id, else its place                                              |
| `sampleFromMatch.ts` | A sample a widget's match takes, made from its tests                                                             |
| `useReader.ts`       | Part of the state: who's reading, and the log of what widgets asked of the app                                   |
| `logCalls.ts`        | A view of the context whose functions are reported by name with what they're given, never run, answering nothing |
| `ContextPopover.vue` | Who's reading, “What the preview's reader is…”: the context's values, to change                                  |
| `readTyped.ts`       | A value typed into it, as `true`, `false`, a number or the words                                                 |
| `ActionsPopover.vue` | The log of what widgets asked of the app, newest first, in pegboard's `BarPopover`                               |
| `pickedNode.ts`      | The node a click landed on, and the widget it's in; `nodeSelector`, a node as drawn                              |
| `placeholderNote.ts` | Why a block on the canvas drew nothing, in words                                                                 |

## Changing it

- **Layout.** The frames sit side by side in centred rows as wide as the canvas shows at its zoom. That's at 100% while
  it fits, so fitting and the rows never chase each other.
- **Covered.** While an overlay covers the canvas's top (`coveredTop`, a plugin's prompt), the frames sit below it, from
  the top rather than centred, and the canvas scrolls back up to show them as it grows.
- **Marks.** Each frame is marked `data-frame-focused` and `data-frame-variant`, which other packages read. The variant
  is the one pinned, else the one its rules drew.
- **Zoom** is pegboard's `useCanvasView`, given to the frames as `--canvas-scale` so a frame's tag stays one size on
  screen. A change of widget, frames, zoom or docked panels re-centres the frames in what the docked panels leave.
- **Dragging the width** snaps onto a size's edge (`SIZE_EDGES`) and the presets unless Alt is held. A drag from the
  left edge moves the view with it, so the edge stays under the pointer.
- **Select** hears a click in the capture phase, before any block, and stops it there so no action runs.
- **Try** draws with `readerContext`, whose functions only log, and `readerKit`, whose track logs a tap its guard
  stopped. The app's own analytics never hear the editor.
- A block that drew nothing stands in pegboard's `CanvasPlaceholder` (`<Widget>`'s `placeholder` slot), saying why. While
  trying there's none, as for a reader.
