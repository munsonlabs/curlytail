# editor

`JsonEditor.vue`, the component, and what it's drawn with:

- `editorTheme.ts`: its colours (the JSON's, and the editor's around it), from the UI's own CSS variables; the gutter
  is on the background (`--ui-bg`), so a line scrolled sideways passes under its numbers.
- `locateInJson.ts`: where an object's `"id": …` is in the text, so an issue is underlined there and `reveal(id)`
  selects it.
