# layouts/src/bars

The bars floating round the canvas, each an `EditorPill`, as the widget editor's are. How far they've folded is the
editor's `compact`.

| File                 | What it is                                                                        |
| -------------------- | --------------------------------------------------------------------------------- |
| `NameBar.vue`        | Top left: the `leading` slot and the layout's name                                |
| `ViewBar.vue`        | In the middle: the screen, its width, and light or dark                           |
| `ToolBar.vue`        | Top right: Simple or Full, undo and redo, the page's theme or ⋯, and `trailing`   |
| `BottomBar.vue`      | Along the bottom: in Full, `LayoutVariants` and who's reading; a button per panel |
| `LayoutVariants.vue` | Which variant draws, and each one's name and rule                                 |

**`NameBar.vue`.** The name is as wide as it is, up to 12rem, then 7rem and 4.5rem as the bars fold. It's ringed as it's
typed in.

**`ViewBar.vue`.** The width in px is beside the screen until the buttons fold. Each button says what it previews
(pegboard's `EditorChoice`). Short of room, they're one `EditorChoicesMenu`.

**`ToolBar.vue`.** Simple or Full are the editor's `EDITOR_MODES`, as the widget editor offers them.

**`LayoutVariants.vue`.** Automatic, Base and each variant are a chip, and a click pins one. Each variant's name and rule
are on a card of its own in a popover, ringed while it's the one being edited.
