# inspector/src/canvas

`CanvasDrop.vue`, an overlay: the studio's canvas takes a block from Insert or a row from Layers, landing on the open
widget's node under the pointer by `itemPosition` (a node of a widget drawn inside it is left be), pegboard's
`DropIndicator` drawing the line or box where it'd go, and `dropItem` making the change; the canvas scrolls as a drag
nears its edge.

`StateOnCanvas.vue`, an overlay: while Style edits a state (Hover, say), the selected node is drawn in it, by the rule
core's stylesheet has for it keyed on the node (`styleState.ts`), so what's changed is seen without pointing at it.

`CanvasEditing.vue`, an overlay, while the studio's pointer is Select (the studio picks the node clicked, a component's or a Widget block's
use for a node inside it): the node pointed at outlined, every node of the open widget but its root draggable (pegboard's
`useDraggables`, faded while it's dragged, `CanvasDrop` taking it), pegboard's `ContextMenu` on a right-click with
`useSelectedNode`'s menu (Ask the AI, only when a plugin provides the `ai` service; its edits; Copy as JSON; Show in the JSON; delete or hide),
and the keys: ⌘D, ⌘↑ and ⌘↓, Delete (hiding, in a variant) and Escape.
