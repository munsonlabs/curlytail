# inspector/src/canvas

Three overlays on the editor's canvas, and the keys it hears.

**`CanvasDrop.vue`** takes a block from Insert or a row from Layers. It lands on the open widget's node under the
pointer by `itemPosition`; a node of a widget drawn inside it is left alone. Pegboard's `DropIndicator` draws the line or
box where it would go, and `dropItem` makes the change. The canvas scrolls as a drag nears its edge.

**`StateOnCanvas.vue`.** While Style edits a state (Hover, say), the selected node is drawn in it, so what's changed is
seen without pointing at it. It uses the rule core's stylesheet has for that state, keyed on the node (`styleState.ts`).

**`CanvasEditing.vue`** works while the editor's pointer is Select. The editor picks the node clicked, or a component's
or a Widget block's use for a node inside it.

- The node pointed at is outlined.
- Every node of the open widget but its root is draggable (pegboard's `useDraggables`). It fades while it's dragged,
  and `CanvasDrop` takes it.
- A right-click opens pegboard's `ContextMenu` with `useSelectedNode`'s menu: Ask the AI (only when a plugin provides
  the `ai` service), its edits, **Move to** each of a webview's other parts that would take it, Copy as JSON, Show in
  the JSON, and delete or hide.
- The keys are ⌘D, ⌘↑ and ⌘↓, ⌫ or Delete (hiding, in a variant) and Escape, in `canvasKeys.ts`. The `?` list's
  Editing group is made from the same list, so it names each key the canvas hears.
