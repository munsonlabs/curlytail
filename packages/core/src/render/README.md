# core/src/render

`Widget.vue` draws a definition: a root element marked with the widget's id, and its root node. It makes the widget's
renderer (`renderer.ts`), which reads a value path from the `values` it's given, and provides it to every node below.
`WidgetNode.vue` draws one node with its block's component and the node's props, each bound prop read from its path
over the node's own value (kept while the path reads nothing, else `null`). It marks its element with `data-node-id`,
then draws its children inside it when the block holds them. A node of a type no block has draws nothing, and the rest
still draws. Drawing never changes the definition.
