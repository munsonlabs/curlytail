# editor/src/canvas

`EditorCanvas.vue` is the editor's `canvas`. It's the whole window under the panels and bars, the one dotted stage,
and the one that scrolls. The open widget is drawn on it with `<Widget>`, as an app does.

| File                 | What it is                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| `EditorCanvas.vue`   | The canvas: the open widget in its frames, zoomed and panned, a click trying it or picking a node |
| `usePreview.ts`      | Part of the state: the samples, the width, the scheme, what the frames show, and the zoom         |
| `previewFrames.ts`   | The frames, each named: one, or one for each sample, edge case, width, scheme or variant          |
| `edgeCases.ts`       | A sample bent as real data is: words three times as long, fields missing, lists empty             |
| `FrameEdges.vue`     | The focused frame's width handles, beside each edge                                               |
| `resizedWidth.ts`    | A dragged width in whole pixels, snapped onto a size's edge or a preset                           |
| `variantWidth.ts`    | The width a pinned variant draws at                                                               |
| `options.ts`         | The canvas's widths, its schemes (Page, Light, Dark) and its frame modes                          |
| `describeSample.ts`  | A sample's name on its frame: its title, name or id, else its place                               |
| `sampleFromMatch.ts` | A sample a widget's match takes, made from its tests                                              |
| `useReader.ts`       | Part of the state: who's reading, and the log of what widgets asked of the app                    |
| `logCalls.ts`        | A view of the context whose functions are reported by name with what they're given, never run     |
| `ContextPopover.vue` | Who's reading, “What the preview's reader is…”: the context's values, to change                   |
| `readTyped.ts`       | A value typed into it, as `true`, `false`, a number or the words                                  |
| `ActionsPopover.vue` | The log of what widgets asked of the app, newest first, in pegboard's `BarPopover`                |
| `pickedNode.ts`      | The node a click landed on, and the widget it's in                                                |
| `placeholderNote.ts` | Why a block on the canvas drew nothing, in words                                                  |

## The frames

There's a frame for each of `studio.frames`: one, on the sample picked, until the Frames popover draws several. Its
slot can draw something else instead.

- **Layout.** The frames sit side by side, wrapping into centred rows as wide as the canvas shows at its zoom. That's
  at 100% while it fits, so fitting and the rows never chase each other, and never narrower than the widest frame.
- **Each frame** is pegboard's `CanvasFrame`. Its tag names it (a Widths frame says “Narrow · 280px”), then says only
  what isn't as picked: a width other than the one chosen, the variant it draws (in the warning colour), and its scheme.
  The focused one is drawn out, and a quieter one's label focuses it.
- **Marks.** Each is marked `data-frame-focused` and `data-frame-variant`. The variant is the one pinned, else the one
  its rules drew, which the widget says. The frame's tag says it too, except where the frames are each a variant.
- **A component** is drawn with its props' examples (`component/withPropValues.ts`), which pick its variants too.
- **Nothing to draw.** No widget (“Start one from the widget menu, top left.”), or no sample its match takes, is said in
  a `BaseEmpty`. The second has a button that adds a sample it takes (`sampleFromMatch.ts`, made from its tests).

**Dragging the width.** The focused frame's edges drag the width to any between 240 and 1200, or the arrow keys nudge
it. It snaps onto where a size starts and onto the presets, unless Alt is held. The width on the frame and in the bar
follows, and the variants with it. A drag from the left edge moves the view with it, so the edge stays under the
pointer. There's no dragging while the frames are each a width or a variant, whose widths are what they show.

## Zoom and scroll

The canvas is zoomed by pegboard's `useCanvasView`. The zoom is given to the frames as `--canvas-scale`, so each frame's
tag stays the same size on screen.

- ⌘ and the wheel, or a pinch, zooms about the point under the pointer once the frames are bigger than the canvas.
  Space and a drag pans.
- What fits in what the docks leave is centred both ways, and doesn't scroll.
- What doesn't fit scrolls just far enough to reach each edge, with room under the top bars, over the bottom one and at
  the sides. Its dots follow the zoom.
- Any other change of widget, frames, zoom or docked panels brings the frames back to the middle of what the docked
  panels leave. With none docked at the end, a card floating beside what's picked counts too. The room they take is
  left out of the fit as well.
- On a phone it opens zoomed out, one frame across the screen.

## Try and Select

**Try.** While the studio's `pointer` is `try`, a click is a reader's tap. The kit's guard asks first, as in an app, and
what the widget asks of the app is logged (`useReader.ts`).

**Select.** While it's `select`, the canvas hears a click in the capture phase, before any block. `pickedNode.ts` finds
the nearest element with a `data-node-id`, and the `data-widget` it's in. The click is stopped there so no action runs,
and that node is picked, its widget opened first when it isn't. A click on the canvas round the frames (not a control
there, nor a pan) picks nothing again.

- The node under the pointer is the studio's `hovered`.
- The picked one is framed by pegboard's `SelectionFrame`, named by its block's label. It's framed in the focused
  frame, else wherever the widget draws it. It isn't framed while trying, or while a frame's edge or a block is dragged.
- A block that drew nothing or failed stands in pegboard's `CanvasPlaceholder` (`<Widget>`'s `placeholder` slot),
  named by its block's label. It says why (`placeholderNote.ts`), in red for one that failed, and is picked as the
  block is. While trying there's none, as for a reader.

## The parts

**`usePreview.ts`** holds the samples the open widget takes (a component takes any) and the one focused
(`focusSample`). It holds the width, the scheme (`auto` is the page's), what the frames show (`frameMode`), the variant
each drew, and pegboard's `useZoom`.

**`previewFrames.ts`.** The frames are one, of the focused sample (`one`, the first), or one for each sample taken. Or
they're the focused sample's edge cases, or it at each width, or light and dark, or as each variant (at a width it
applies at). Each is the preview as it is with its one setting changed, and the one like it is focused.

**`edgeCases.ts`** keeps what the match tests and the id, and links and dates too. A case that changes nothing is left
out.

**`FrameEdges.vue`.** Each handle is a short pill at mid-height beside an edge, the same size on screen at any zoom. It
shows while the frame's pointed at or a handle has focus, in the primary colour while dragged. Each is pegboard's
`DragHandle`, a separator the arrow keys nudge by 10px. It tells the width dragged to and from which edge, and snaps
unless Alt is held.

**`resizedWidth.ts`** keeps a width within how far a frame drags. It snaps onto a size's edge (`SIZE_EDGES`, 300px and
500px, where a variant's sizes start), or onto a preset it comes within 12px of.

**`variantWidth.ts`.** A pinned variant draws at the width picked, where its width rules hold. Else it's the nearest of
the canvas's widths where they do, else the nearest edge of what they allow.

**`options.ts`** has one width for each of a widget's sizes, and how far a frame's edge drags it.

**`useReader.ts`** keeps the app's `context` as a copy to change, and the actions log. The canvas draws with
`readerContext`, whose functions only log, and `readerKit`. That's the kit with a track of the studio's own, which logs
a tap its guard stopped, so the app's analytics never hear the studio. `logCalls.ts` reports functions however deep.

**`ContextPopover.vue`** is given the `kit`, and lists its context sources' fields. Each is `source.name`, with its
description as a tooltip and its own control: a switch for a boolean, a select of its `options`, or a box. Then come
each other plain value of the context, changed in place so what's drawn follows, and a value added by name. Its button
counts those set, in the warning colour.

**`ActionsPopover.vue`** shows each at its time, with Clear. A dot on it marks what's new since it was last opened. With
none, it says how to make some: Try, H, then a tap.

**`placeholderNote.ts`** says the field the block read that was empty here, or why it failed, or that nothing was
given it.
