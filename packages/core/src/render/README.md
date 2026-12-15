# core/src/render

`Widget.vue` draws a definition: a root element marked with the widget's id, and its root node. `WidgetNode.vue` draws
one node with its block's component and the node's props, marks its element with `data-node-id`, then draws its
children inside it when the block holds them. A node of a type no block has draws nothing, and the rest still draws.
Drawing never changes the definition.
