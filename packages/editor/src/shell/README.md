# editor/src/shell

The bars floating round the canvas, each an `EditorPill`, and how they fold.

| File                | What it is                                                                      |
| ------------------- | ------------------------------------------------------------------------------- |
| `IdentityBar.vue`   | Top left: the widget's name, opening the list of widgets and components         |
| `widgetGroups.ts`   | That list's groups: the widgets, the library's components and the starter ones  |
| `ViewportBar.vue`   | Top middle: the width, and light or dark                                        |
| `viewportMenu.ts`   | The width and light or dark as submenus of ⋯, for a phone                       |
| `ToolBar.vue`       | Top right: Simple or Full, undo and redo, the issues, the page's theme, and ⋯   |
| `editorModes.ts`    | `EDITOR_MODES`, Simple or Full, which the layout editor shares                  |
| `PreviewBar.vue`    | The bottom bar: how the canvas is drawn and used, the panels' buttons, the zoom |
| `TryHint.vue`       | Pegboard's `CanvasHint` while Try is on                                         |
| `FramesPopover.vue` | What the frames show, and the kit's theme they draw with                        |
| `SamplePopover.vue` | The sample drawn, of those the widget takes                                     |

**Along the top**, the bars sit in a row that never wraps. The plugins' `top` sit beside the middle one.

**`IdentityBar.vue`.** The widget's name has a puzzle before it for a component. It opens a `BaseCommandPalette`, “Find
a widget or component…”, which says “Nothing called “x”.” when nothing is.

- The widgets, the components and the starter ones are listed apart (`widgetGroups.ts`).
- A widget is said by what it draws (“article”, “any data”), or “part of the page: header”, or “never picked: X first”.
- A component says how many use it, or that it's unused.
- Each is marked when it's changed. While the studio's `published` is false, the foot says “Not published yet”, and no
  change is marked.
- The foot also has New widget or component, and ⋯, which closes the list as it runs. ⋯ moves the widget earlier or
  later, imports or exports, runs what the plugins' `widgetMenu` give, or deletes it.
- A delete is undone from the toast that says so. A component a widget still draws can't be deleted, and its menu says
  which widget.

**`ViewportBar.vue`** has the width, in px beside it, with the tooltip “Drag a frame's edge for any width”. Light or
dark is pegboard's `EditorChoice`.

**`ToolBar.vue`**, in order:

- Simple or Full, pegboard's `EditorSegmented` of `EDITOR_MODES`;
- undo and redo, from pegboard's `undoControls`;
- the plugins' `toolbarStart`;
- the issues, and the page's theme;
- ⋯, with every command, the shortcuts and the tour;
- the plugins' `toolbar`.

**Along the bottom**, the bar is centred on the window. `TryHint.vue` shows over it while Try is on. `PreviewBar.vue`
has, in order:

- the plugins' `bottomBar`;
- Select or Try, pegboard's `ToolToggle`, the one that's on solid, with V and H in their tooltips;
- the actions log (Full's);
- `FramesPopover.vue`, what the frames show, and the kit's theme they draw with when it has more than one;
- when the widget draws, or a component's props and uses (Full's);
- `SamplePopover.vue`, the sample drawn, of those the widget takes. Opening it picks nothing;
- who's reading;
- the variant and every variant's rules (Full's, `variants/VariantsPopover.vue`);
- a button for each panel (`data-tour="panel-button-<id>"`);
- the zoom.

**Folding.** The studio's `compact` is how far the top folds to fit the window. Pegboard's `useFitLevel` raises it a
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
