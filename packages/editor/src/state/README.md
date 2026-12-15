# editor/src/state

`createStudio.ts`: `createStudio({ kit, widgets, selectedId })`, the state every part reads. `selected` and
`selectedNode` are worked out from ids, never stored, so they're never stale; `issues` is `validateDefinition`'s,
again whenever the widget changes. `select` opens another widget with nothing picked and nothing to undo; `selectNode`
picks a node. `apply` is the one way the open widget changes: it takes the next widget, or a function given a copy
(`clone`) to change, keeps the one it replaced for `undo`, clears what `redo` would take, and writes it in a new list,
following its id. An edit with no widget open throws a sentence. `provideStudio` shares a studio with the parts below,
and `useStudio` finds it.
