# editor/src/shell

The bars floating round the canvas, each an `EditorPill`, and how they fold. Along the top, in a row that never
wraps: `IdentityBar.vue` top left (the widget's name, a puzzle before a component's, opening a `BaseCommandPalette`, “Find a widget or component…”, “Nothing called “x”.” when nothing is, of the widgets, its components and the starter
ones apart (`widgetGroups.ts`), a widget said by what it draws (“article”, “any data”), or “part of the page: header”, or “never picked: X first”, a component used by how many or
unused, each marked when it's changed; in its foot New widget or component, “Not published yet”, no change marked, while the studio's `published` is false, and ⋯ (closing the list as it runs) to move it earlier or later, import or export, what the plugins' `widgetMenu` give, or delete it, undone from the toast that says so, but not a component a widget
still draws, its menu saying which),
`ViewportBar.vue` in the middle (the width, in px beside it, its tooltip “Drag a frame's edge for any width”, and light or dark, pegboard's `EditorChoice`), and `ToolBar.vue` top right
(Simple or Full, pegboard's `EditorSegmented` of `editorModes.ts`'s `EDITOR_MODES`, which the layout editor shares; undo and redo from pegboard's `undoControls`, the plugins' `toolbarStart`, the issues, the page's theme, ⋯ with every
command, the shortcuts and the tour, and the plugins' `toolbar`); the plugins' `top` sit beside the middle one. Along the bottom, centred on the
window (the plugins' `bottomBar` first): `TryHint.vue`, pegboard's `CanvasHint` while Try is on, and `PreviewBar.vue` (Select or Try, pegboard's `ToolToggle`, the one
on solid, V and H in their tooltips, and the actions log (Full's); then `FramesPopover.vue` for what the frames show (and the kit's theme they draw with, when it has more than one), when it draws or a component's props and uses (Full's), `SamplePopover.vue` for the sample drawn, of those the widget takes (opening it picks nothing),
who's reading, the variant and every variant's rules (Full's, `variants/VariantsPopover.vue`); a button for each panel (`data-tour="panel-button-<id>"`); and the zoom).

The studio's `compact` is how far the top folds to fit the window, pegboard's `useFitLevel` raising it a step at a
time until no two bars meet, none runs off the window and none is squeezed:

| `compact` | What folds                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------ |
| 1         | A plugin's `top` (Ask AI) is its icon                                                            |
| 2         | Light or dark is one button that cycles                                                          |
| 3         | The width is a menu, its number on it                                                            |
| 4         | The plugins' `toolbarStart` buttons that have a `menu` go into ⋯                                 |
| 5         | Simple or Full and the page's theme go into ⋯                                                    |
| 6         | The widget's name is cut short, and the app's `leading` and `actions` are told they're `compact` |
| 7         | The width and light or dark are one menu, and the middle bars stop being centred                 |
| 8         | Undo and redo go into ⋯ (⌘Z and ⇧⌘Z still do them), and the name is cut shorter, with no icons   |
| 9         | The width and light or dark go into ⋯ as submenus (`viewportMenu.ts`), for a phone               |
| 10        | The issues show only while there are some                                                        |

`bottomCompact` is the bottom bar's, on its own: at 1 its panel buttons are one Panels menu, each checked while open,
and at 2 the zoom is in it too.
