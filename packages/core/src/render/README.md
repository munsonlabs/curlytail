# core/src/render

`Widget.vue` draws a definition: a root element marked with the widget's id, and its root node. Its kit is its `kit`
prop, else what `provideKit` gave (with neither, a `[curlytail] …` sentence); its `data` is the item it draws, its
`index` where it sits, and its `context` the app's, else what `provideKit` gave. It makes the widget's renderer
(`renderer.ts`) and provides it to every node below: the kit, and reading a value path through the kit's sources, each
set up lazily in the widget's effect scope (`kit/sources.ts`). `WidgetNode.vue` draws one node with the kit's block of
its type and the node's props over its spec's defaults, each bound prop read from its path over the node's own value (kept while the path reads
nothing, else `null`). It marks its element with `data-node-id`, then draws its children inside it when the block holds
them. A node of a type no block has draws nothing, and the rest still draws. Drawing never changes the definition.
