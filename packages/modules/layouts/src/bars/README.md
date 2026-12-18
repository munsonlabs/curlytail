# layouts/src/bars

The bars floating round the canvas, each an `EditorPill`, as the widget editor's are: `NameBar.vue` top left (the
`leading` slot and the layout's name, as wide as it is up to 12rem, then 7rem and 4.5rem as the bars fold, ringed as it's
typed in), `ViewBar.vue` in the middle (the screen, its width in px beside it till the buttons fold, and light or dark,
each saying what it previews, pegboard's `EditorChoice`, one `EditorChoicesMenu` short of room), `ToolBar.vue` top right (Simple or Full, the editor's `EDITOR_MODES` as the widget editor offers them, undo and redo, the
page's theme or ⋯, and the `trailing` slot), and `BottomBar.vue` along the bottom (in Full, `LayoutVariants.vue`, which
variant draws (Automatic, Base and each one, a chip a click pins) and each one's name and rule on a card of its own in a popover, ringed while it's the one being edited, and who's reading; then a button for each panel). How far they've folded is the editor's `compact`.
