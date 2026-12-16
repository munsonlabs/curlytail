# editor/src/component

A component's own parts in the bottom bar, in place of when it draws (a component is never picked for data).

| File                 | What it is                                                                                                                                                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ComponentProps.vue` | Its props, each use given them and reading them inside as `props.<name>`: each one's name (renamed, every binding of the component's reading it follows), type, options, default and whether it's required; added and removed |
| `UsedByPopover.vue`  | What draws it, each opened from there: “Used by N: changing it changes them”, or “Not used yet: add it to a widget like any block, from Insert.”                                                                              |
| `componentEdit.ts`   | Pure edits to a copy: a prop added, removed, renamed (in its bindings, `if`s and variants too), a field of one set (one left empty taken out), and what uses a component                                                      |
| `readDefault.ts`     | A default as typed for a prop's type, and as it's shown                                                                                                                                                                       |
