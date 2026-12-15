# core/src

Each file at the top is an entry (`index.ts` for an app, `editing.ts` for an editor); each folder is one part of drawing
a widget, with its own README.

| Folder         | What it holds                                                                |
| -------------- | ---------------------------------------------------------------------------- |
| `types/`       | A definition, its nodes, a block and its props: the shapes every part shares |
| `render/`      | `<Widget>` and `<WidgetNode>`: a definition drawn as its tree, node by node  |
| `definitions/` | Working with a definition as data: walking its tree, ids from names          |
| `blocks/`      | The blocks widgets are built from                                            |
