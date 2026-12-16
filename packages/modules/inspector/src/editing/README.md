# inspector/src/editing

What every part of the inspector shares. `useEditing()` is the studio (`useStudio`), its kit with the library's
components as blocks (`withComponents`), so a component is added, fitted and bound as a kit's block is, the app's field
hints (the `fieldHints` service), and `applyAndSelect`, an edit applied and the node it names selected.
`useAddBlock()` adds a block by what's selected (`insertBlock`), or says in a toast that it doesn't go there.
