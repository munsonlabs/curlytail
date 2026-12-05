<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Jsonpad">

# @munsonlabs/jsonpad

</div>

A JSON editor for Vue, in CodeMirror: highlighted, folded by its brackets, its own undo, where the text doesn't parse underlined, and your own issues underlined at the object they're about.

```vue
<script setup>
import { JsonEditor } from '@munsonlabs/jsonpad'

const text = ref(JSON.stringify(value, null, 2))
const issues = [{ id: 'title', message: 'Binds to nothing', severity: 'warning' }]
</script>

<template>
  <JsonEditor v-model="text" :issues="issues" label="The widget, as JSON" />
</template>
```

| Prop / event           | Is                                                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `v-model`              | The text. A change from outside replaces it, keeping the cursor, and stays out of the editor's own undo.             |
| `issues`               | `{ id, message, severity }`: each underlined at the object whose `"id"` is `id`. `severity` is `error` or `warning`. |
| `label`, `placeholder` | Its accessible name, and what shows while it's empty.                                                                |
| `ready(view)`          | The CodeMirror `EditorView`, once it's made.                                                                         |
| `reveal(id)`           | Exposed: selects an object's id and scrolls to it.                                                                   |

## The document behind it

`useEditableDocument({ current, write, check? })` is one JSON document edited two ways, with undo across both: by
an app's own controls (`apply(next)`, one undo step each, or none with `{ record: false }`, a drag's later moves),
and by typing its JSON (`edit(text)`, taken whenever the text parses and `check(next)` finds nothing wrong, a burst
of typing one step). It answers `text` (which follows the document, except while it's typed, so the cursor stays),
`parseError`, `apply`, `edit`, `undo`, `redo` and its `history`. `current()` is the document now; `write(next)` puts
a new one in its place. A studio can edit a widget with it, and a layout editor a layout.

Inside it, and exported for any document a page keeps (a library's theme, say), `useHistory({ limit?, settle? })` is the undo: `record(before, { burst? })`, `undo(current)`,
`redo(current)`, `clear()`, `canUndo`, `canRedo`. A burst records at most once per `settle` ms.

`locateInJson(text, id)` is where `"id": …` is in the text, as `JSON.stringify(value, null, 2)` writes it: `{ start, end, line }`.

It fills its parent (`flex: 1`). Its colours are [Nuxt UI](https://ui.nuxt.com)'s CSS variables (`--ui-primary`, `--ui-text`…), so it follows the app's theme and light or dark mode, with fallbacks for a page without them.
