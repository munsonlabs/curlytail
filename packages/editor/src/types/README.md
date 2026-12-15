# editor/src/types

The shapes the editor's parts share. A **studio** is the state every part reads: the `kit`, its `widgets`, the one open
(`selectedId`, `selected`), the node picked in it (`node`, `selectedNode`), its `issues`, and whether there's anything to
undo or redo; and what changes it: `select`, `selectNode`, `apply`, `undo` and `redo`. Its **options** are the kit, the
widgets and which to open. An **edit** is the next definition, or a function given a copy of the open one to change. A
**definition read** is text typed into the JSON panel as a widget, or why it isn't one. `vite-env.d.ts` lets
TypeScript read `.vue` imports.
