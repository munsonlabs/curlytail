# inspector/src

`index.ts` is the entry: the plugin, and the model. `plugin.ts` is `visualEditing()`, the panels and overlays it gives
the studio, each part a `lazy` import, loaded with the editor rather than the app; `inspectorIcons.ts` adds the Lucide
icons it draws beyond pegboard's and the editor's. Each folder is one part.

| Folder     | What it holds                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------- |
| `model/`   | The widget as data: nodes, fields, order, slots, drops and bindings, each edit a new definition |
| `editing/` | What every part shares: the studio, its kit with the library's components, and adding a block   |
| `layers/`  | The Layers tab: the tree, and its head's Add                                                    |
| `insert/`  | The Insert tab: every block to add, in its group                                                |
| `canvas/`  | Dropping on the canvas                                                                          |
| `types/`   | A node's fields, a drop's position, a place to add, what's dragged, and an app's field hints    |
