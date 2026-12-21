# inspector/src

`index.ts` is the entry: the plugin, and the model. `studio.ts` is the `./studio` entry, the module, its plugin given
the open library's app's field hints. Each folder is one part.

- `plugin.ts` is `visualEditing()`: the panels, overlays, commands and shortcuts it gives the editor. Each part is a
  `lazy` import, loaded with the editor rather than the app.
- `tour.ts` is the guided tour's steps that `plugin.ts` gives the editor.
- `inspectorIcons.ts` adds the Lucide icons it draws beyond pegboard's and the editor's.

| Folder     | What it holds                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------- |
| `model/`   | The widget as data: nodes, fields, order, slots, drops and bindings, each edit a new definition |
| `editing/` | What every part shares: the editor, its kit with the library's components, and adding a block   |
| `layers/`  | The Layers tab: the tree, and its head's Add                                                    |
| `insert/`  | The Insert tab: every block to add, in its group                                                |
| `design/`  | The Design tab: the selected element's sections, or with none the widget's settings             |
| `canvas/`  | Dropping on the canvas, a state drawn on it, and editing on it with Select                      |
| `types/`   | A node's fields, a drop's position, a place to add, what's dragged, and an app's field hints    |
