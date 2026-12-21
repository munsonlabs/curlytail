# editor/src

`index.ts` is the entry; `CurlytailStudio.vue` makes the state from its props and `v-model`s, draws the app's `leading` and `actions` slots in the bars, shares it with its parts and lays them out as
pegboard's editor recipe does: the canvas filling it, between the docks and clear of a panel floating beside it; the bars (`shell/`) floating over it, folded
by pegboard's `useFitLevel` until they fit; the panels (Props; Theme, Icons, Variants and Data as tabs of one group; and JSON) in pegboard's docks, the studio's `docks`
keeping where each is, laid out by `DockLayout` (down the side, each in a `DockGroup` whose head names it, the drop
zones while one's dragged, and on a phone the sheet), Props in a `DockFloating` by the picked block when floated; the plugins' `overlays`; ⌘K's `CommandPalette`, the
`?` `ShortcutsSheet` and the tour's `TourCard`; and the studio's keys heard by pegboard's `useShortcuts`.
`editorIcons.ts` adds the Lucide icons the parts draw that pegboard doesn't bundle. Each folder is one part, with its
own README.

| Folder       | What it holds                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `types/`     | The editor, its options and an edit: the shapes every part shares                                                       |
| `state/`     | `createEditor`: the open widget and node, `apply` and `edit`, undo and redo, the issues, the panels, the widgets' order |
| `canvas/`    | The open widget drawn on a sample it takes, or several frames side by side, zoomed, a click on it picking a node        |
| `props/`     | The picked block's props, a field for each its spec has                                                                 |
| `match/`     | Which data a widget is for, as rules: the bottom bar's fields, `IfField` and `MatchFields`, and a test in words         |
| `variants/`  | The Variants tab: a widget's variants, tried in order, and pinning one                                                  |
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
| `sync/`      | A library's drafts, layouts, look and icons kept in step with the server                                                |
| `library/`   | A new widget or component, blank or a copy; JSON imported through `admit`; the widgets exported                         |
| `json/`      | The open widget as JSON to type into, and what's wrong with it, under it and in the toolbar                             |
