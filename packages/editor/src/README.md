# editor/src

`index.ts` is the entry. `editorIcons.ts` adds the Lucide icons the parts draw that pegboard doesn't bundle. Each folder
is one part, with its own README.

`CurlytailEditor.vue` makes the state from its props and `v-model`s, and shares it with its parts. It draws the app's
`leading` and `actions` slots in the bars, and lays its parts out as pegboard's editor recipe does:

- the canvas, filling it between the docks and clear of a panel floating beside it;
- the bars (`shell/`), floating over it, folded by pegboard's `useFitLevel` until they fit;
- the panels in pegboard's docks: Props; Theme, Icons and Data as tabs of one group; and JSON. The editor's
  `docks` keep where each is;
- `DockLayout` lays them out down the side, each in a `DockGroup` whose head names it. It draws the drop zones while
  one's dragged, and the sheet on a phone. Props goes in a `DockFloating` by the picked block when it's floated;
- the plugins' `overlays`;
- ⌘K's `CommandPalette`, the `?` `ShortcutsSheet` and the tour's `TourCard`.

The editor's keys are heard by pegboard's `useShortcuts`.

| Folder       | What it holds                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `types/`     | The editor, its options and an edit: the shapes every part shares                                                       |
| `state/`     | `createEditor`: the open widget and node, `apply` and `edit`, undo and redo, the issues, the panels, the widgets' order |
| `canvas/`    | The open widget drawn on a sample it takes, or several frames side by side, zoomed, a click on it picking a node        |
| `props/`     | The picked block's props, a field for each its spec has                                                                 |
| `match/`     | Which data a widget is for, as rules: the bottom bar's fields, `IfField` and `MatchFields`, and a test in words         |
| `variants/`  | The Variant popover: a widget's variants, tried in order, and pinning one                                               |
| `component/` | A component's own props and what uses it, in the bottom bar                                                             |
| `fetch/`     | The Data tab: the open widget's own data from URLs                                                                      |
| `theme/`     | The Theme tab: the library's look, or the open widget's own `vars` over it                                              |
| `icons/`     | The Icons tab: the library's icon set, `LibraryIconPicker` and `IconSetSelect`                                          |
| `images/`    | `LibraryImagePicker`: a picture from the library's own images                                                           |
| `shell/`     | The bars round the canvas, and how they fold as the window narrows                                                      |
| `plugins/`   | `definePlugin`, what plugins give the editor, and `<PluginSlot>` where their parts are drawn                            |
| `commands/`  | ⌘K's commands and the keys, and the sheet that lists them                                                               |
| `tour/`      | The guided tour                                                                                                         |
| `page/`      | The frame a studio's pages share, a module's too: a page, the mark, a widget as a card, loading and failing, a phone    |
| `host/`      | A module's studio part (`defineModule`), the host's context (`useHost`), services and the parts drawn at a place        |
| `sync/`      | A library's layouts kept in step with the server (`useLayouts`)                                                         |
| `library/`   | A new widget or component, blank or a copy, and widgets imported (through `admit`) and exported as JSON                 |
| `json/`      | The open widget as JSON to type into, and what's wrong with it, under it and in the toolbar                             |
