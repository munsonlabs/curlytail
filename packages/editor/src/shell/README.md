# editor/src/shell

The bars floating round the canvas, each an `EditorPill`, and how they fold.

| File                | What it is                                                                      |
| ------------------- | ------------------------------------------------------------------------------- |
| `IdentityBar.vue`   | Top left: the widget's name, opening the list of widgets and components         |
| `widgetGroups.ts`   | That list's groups: the widgets and the library's components                    |
| `ViewportBar.vue`   | Top middle: the width, and light or dark                                        |
| `viewportMenu.ts`   | The width and light or dark as submenus of ⋯, for a phone                       |
| `ToolBar.vue`       | Top right: Simple or Full, undo and redo, the issues, the page's theme, and ⋯   |
| `editorModes.ts`    | `EDITOR_MODES`, Simple or Full, which the layout editor shares                  |
| `PreviewBar.vue`    | The bottom bar: how the canvas is drawn and used, the panels' buttons, the zoom |
| `TryHint.vue`       | Pegboard's `CanvasHint` while Try is on                                         |
| `FramesPopover.vue` | What the frames show, and the kit's theme they draw with                        |
| `SamplePopover.vue` | The sample drawn, of those the widget takes                                     |

## Changing it

- The top bars sit in a row that never wraps, the plugins' `top` beside the middle one. The bottom bar is centred on
  the window.
- The plugins' parts go in fixed places: `toolbarStart` after undo, `toolbar` last, `bottomBar` first in the bottom bar.
- Each panel's button is marked `data-tour="panel-button-<id>"`, which the tour points at.
- The widget list marks what each plugin's `widgetMarks` names, saying its `label` beside each, and its `note` under
  the list.

**Folding.** The editor's `compact` is how far the top folds to fit the window. Pegboard's `useFitLevel` raises it a
step at a time, until no two bars meet, none runs off the window, and none is squeezed:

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

`bottomCompact` is the bottom bar's, on its own. At 1, its panel buttons are one Panels menu, each checked while open.
At 2, the zoom is in it too.
