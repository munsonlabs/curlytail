# inspector/src/editing

What every part of the inspector shares. `useEditing()` is the studio (`useStudio`), its kit with the library's
components as blocks (`withComponents`), so a component is added, fitted and bound as a kit's block is, the app's field
hints (the `fieldHints` service), and `applyAndSelect`, an edit applied and the node it names selected.
`useAddBlock()` adds a block by what's selected (`insertBlock`), or says in a toast that it doesn't go there.
`useSelectedNode()` is the node selected and everything that can be done to it (duplicate, wrap, move, delete, hide in
a variant, in and out of a container, its slot, Ask the AI when a plugin provides `ai`, copy it as JSON, show it in the
JSON), as actions and as the menus that offer them: Add's, by its slots; the right-click menu; and Design's ⋯, which ends
with `designMenu.ts`'s Theme, JSON and Close the panel.
