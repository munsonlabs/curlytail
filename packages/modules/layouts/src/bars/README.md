# layouts/src/bars

The bars floating round the canvas, each an `EditorPill`, as the widget editor's are: `NameBar.vue` top left (the
`leading` slot and the layout's name), `ViewBar.vue` in the middle (the screen and light or dark, pegboard's
`EditorChoice`, one `EditorChoicesMenu` short of room), `ToolBar.vue` top right (Simple or Full, the editor's `EDITOR_MODES` as the widget editor offers them, undo and redo, the
page's theme or ⋯, and the `trailing` slot), and `BottomBar.vue` along the bottom (in Full, `LayoutVariants.vue`, which
variant draws and each one's name and rule in a popover, and who's reading; then a button for each panel). How far they've folded is the editor's `compact`.
