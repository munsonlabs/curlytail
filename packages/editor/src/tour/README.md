# editor/src/tour

`useStudioTour.ts`: the guided tour over the real studio, pegboard's `useGuidedTour` with its `TourCard`: a welcome,
the widget on the canvas, then each plugin's steps (`tour(studio)`), then the bars (which widget, its width and scheme, how it's drawn, Theme's button, the issues, the keyboard, ⋯), each found by its `data-tour`
(`tourTarget`) and set up by its `enter()` before it's shown. Starting it closes every dialog. No step un-picks what the person picked, and whatever
a plugin's step picked to show is put back to their pick when it ends. It starts on a first visit (remembered in this
browser) once they're idle, so never under someone already at work, unless the studio's `tour` is off; and from ⋯ or ⌘K
whenever.
