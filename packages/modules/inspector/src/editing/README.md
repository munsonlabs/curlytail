# inspector/src/editing

What every part of the inspector shares.

**`useEditing()`** gives:

- the editor (`useEditor`);
- its kit with the library's components as blocks (`withComponents`), so a component is added, fitted and bound as a
  kit's block is;
- the app's field hints (the `fieldHints` service);
- `applyAndSelect`, which applies an edit and selects the node it names.

**`useAddBlock()`** adds a block by what's selected (`insertBlock`), or says in a toast that it doesn't go there.

**`blockDrop.ts`** is the `blockDrop` service: where a dragged block would go by a node of any of the library's widgets,
and dropping it there, the widget opened and the block selected. A block `from` another widget moves out of it, one
undo for both. The Page panel drops onto a webview's page with it, and a block's **Move to** items use it.

**`useSelectedNode()`** is the node selected and everything that can be done to it: duplicate, wrap, move, delete, hide
in a variant, in and out of a container, its slot, Ask the AI when a plugin provides `ai`, copy it as JSON, and show it
in the JSON. These come as actions, and as the menus that offer them:

- Add's, by its slots;
- the right-click menu;
- Design's ⋯, which ends with `design/designMenu.ts`'s Theme, JSON and Close the panel.
