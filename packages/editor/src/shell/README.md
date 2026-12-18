# editor/src/shell

The bars floating round the canvas, each an `EditorPill`, and how they fold. Along the top, in a row that never
wraps: `IdentityBar.vue` top left (the widget's name, a puzzle before a component's, opening a `BaseCommandPalette`, “Find a widget or component…”, “Nothing called “x”.” when nothing is, of the widgets, its components and the starter
ones apart (`widgetGroups.ts`), a widget said by what it draws (“article”, “any data”), or “part of the page: header”, or “never picked: X first”, a component used by how many or
unused, each marked when it's changed; in its foot New widget or component, “Not published yet”, no change marked, while the studio's `published` is false, and ⋯ (closing the list as it runs) to move it earlier or later, import or export, what the plugins' `widgetMenu` give, or delete it, undone from the toast that says so, but not a component a widget
still draws, its menu saying which),
`ViewportBar.vue` in the middle (the width, in px beside it, and light or dark, pegboard's `EditorChoice`), and `ToolBar.vue` top right
(undo and redo from pegboard's `undoControls`, the plugins' `toolbarStart`, the issues, the page's theme, ⋯ with every
command, the shortcuts and the tour, and the plugins' `toolbar`); the plugins' `top` sit beside the middle one. Along the bottom, between the
docks (the plugins' `bottomBar` first): `TryHint.vue`, pegboard's `CanvasHint` while Try is on, and `PreviewBar.vue` (Select or Try, the actions log,
`FramesPopover.vue` for what the frames show (and the kit's theme they draw with, when it has more than one), `SamplePopover.vue` for the sample drawn, of those the widget takes (opening it picks nothing),
who's reading, a button for each panel, and the zoom).

The studio's `compact` is how far the top folds to fit the window, pegboard's `useFitLevel` raising it a step at a
time until no two bars meet, none runs off the window and none is squeezed:

| `compact` | What folds                                                                                          |
| --------- | --------------------------------------------------------------------------------------------------- |
| 1         | Light or dark is one button that cycles                                                             |
| 2         | The width is a menu, its number on it                                                               |
| 3         | The page's theme goes into ⋯                                                                        |
| 4         | The width and light or dark are one menu                                                            |
| 5         | Undo and redo go into ⋯ (⌘Z and ⇧⌘Z still do them)                                                  |
| 6         | The widget's name loses its chevron                                                                 |
| 7         | The width's menu loses its number, a long name is cut short, and the middle bars stop being centred |
| 8         | The width and light or dark go into ⋯ as submenus (`viewportMenu.ts`)                               |
| 9         | The issues show only while there are some, and the name is cut shorter                              |

`bottomCompact` is the bottom bar's, on its own: at 1 its panel buttons are one Panels menu, each checked while open,
and at 2 the zoom is in it too.
