# editor/src/shell

The bars floating round the canvas, each an `EditorPill`, and how they fold.

| File                | What it is                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `IdentityBar.vue`   | Top left: the widget's name, opening the list of widgets and components                               |
| `widgetGroups.ts`   | That list's groups: the widgets and the library's components                                          |
| `ViewportBar.vue`   | Top middle: the width, and light or dark                                                              |
| `viewportMenu.ts`   | The width and light or dark as submenus of ⋯, for a phone                                             |
| `ToolBar.vue`       | Top right: Simple or Full, undo and redo, the issues, the page's theme, and ⋯                         |
| `editorModes.ts`    | `EDITOR_MODES`, Simple or Full, which the layout editor shares                                        |
| `PreviewBar.vue`    | The bottom bar: how the canvas is drawn and used, the Panels menu and `bar` panels' buttons, the zoom |
| `TryHint.vue`       | Pegboard's `CanvasHint` while Try is on                                                               |
| `FramesPopover.vue` | What the frames show, and the kit's theme they draw with                                              |
| `SamplePopover.vue` | The sample drawn, of those the widget takes                                                           |

## Changing it

- The top bars sit in a row that never wraps. The bottom bar is centred on the canvas the docked panels leave.
- The plugins' parts go in fixed places: `toolbarStart` after undo, `toolbar` last, `bottomBar` first in the bottom bar,
  and `bottom` over it, centred with it (Ask AI's prompt).
- The panels are one Panels menu in the bottom bar, marked `data-tour="panels"` for the tour. Those in one `group`,
  taking turns in a dock, are one choice between lines; the rest are each ticked. One marked `bar` has its own button.
- The widget list marks what each plugin's `widgetMarks` names, saying its `label` beside each, and its `note` under
  the list.

**Folding.** The editor's `compact` is how far the top folds to fit the window. Pegboard's `useFitLevel` raises it a
step at a time, until no two bars meet, none runs off the window, and none is squeezed:

| `compact` | What folds                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------ |
| 1         | Light or dark is one button that cycles                                                          |
| 2         | The width is a menu, its number on it                                                            |
| 3         | The plugins' `toolbarStart` buttons that have a `menu` go into ⋯                                 |
| 4         | Simple or Full and the page's theme go into ⋯                                                    |
| 5         | The widget's name is cut short, and the app's `leading` and `actions` are told they're `compact` |
| 6         | The width and light or dark are one menu, and the middle bars stop being centred                 |
| 7         | Undo and redo go into ⋯ (⌘Z and ⇧⌘Z still do them), and the name is cut shorter, with no icons   |
| 8         | The width and light or dark go into ⋯ as submenus (`viewportMenu.ts`), for a phone               |
| 9         | The issues show only while there are some                                                        |

`bottomCompact` is the bottom bar's, on its own. At 1, the panels with buttons of their own go into the Panels menu,
and a plugin's `bottomBar` part (Ask AI) is its icon. At 2, the zoom is in the menu too.
