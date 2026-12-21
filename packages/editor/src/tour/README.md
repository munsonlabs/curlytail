# editor/src/tour

`useStudioTour.ts` is the guided tour over the real studio, pegboard's `useGuidedTour` with its `TourCard`. Its steps
are, in order:

- a welcome;
- the widget on the canvas;
- each plugin's steps (`tour(studio)`);
- the bars: which widget, its width and scheme, how it's drawn, Theme's button, the issues, the keyboard, and ⋯.

Each step is found by its `data-tour` (`tourTarget`), and set up by its `enter()` before it's shown. Starting the tour
closes every dialog. No step un-picks what the person picked, and whatever a plugin's step picked to show is put back
to their pick when it ends.

It starts on a first visit, remembered in this browser, once the person is idle, so never under someone already at
work. It doesn't when the studio's `tour` is off. It starts from ⋯ or ⌘K whenever.
