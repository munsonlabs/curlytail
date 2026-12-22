# @curlytail/pegboard/json

A JSON editor, in CodeMirror. It's highlighted and folded by its brackets, and has its own undo. Where the text doesn't
parse is underlined, and so are your own issues, at the object they're about. It's an entry of its own, so nothing
else in pegboard brings CodeMirror with it.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { JsonEditor, type JsonIssue } from '@curlytail/pegboard/json'

const text = ref(JSON.stringify({ id: 'card', children: [{ id: 'title', text: 'Hi' }] }, null, 2))
const issues: JsonIssue[] = [{ id: 'title', message: 'Binds to nothing', severity: 'warning' }]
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
| `wrap`                 | A line too long for the box wraps under itself, rather than scrolling sideways. It's off unless set.                 |
| `ready(view)`          | The CodeMirror `EditorView`, once it's made.                                                                         |
| `reveal(id)`           | Exposed: selects an object's id and scrolls to it.                                                                   |

It fills its parent (`flex: 1`). Its colours are [Nuxt UI](https://ui.nuxt.com)'s CSS variables (`--ui-primary`,
`--ui-text`…), so it follows the theme and light or dark mode where they're set to pegboard's tokens around it. It has
fallbacks for a page without them.

## The document behind it

`useEditableDocument({ current, write, check? })` is one JSON document edited two ways, with undo across both.
`current()` is the document now, and `write(next)` puts a new one in its place.

- An app's own controls change it with `apply(next)`, one undo step each. `{ record: false }` records no step, as for a
  drag's later moves.
- Typing its JSON changes it with `edit(text)`. The text is taken whenever it parses and `check(next)` finds nothing
  wrong, and a burst of typing is one step.

It answers `text`, `parseError`, `apply`, `edit`, `undo`, `redo` and its `history`. `text` follows the document, except
while it's being typed, so the cursor stays. A studio can edit a widget with it, and a layout editor a layout.

Its `history` is undo over whole documents (`scripts/useHistory.ts`), with `record(before, { burst? })`,
`undo(current)`, `redo(current)`, `clear()`, `canUndo` and `canRedo`. A burst records at most once per `settle` ms.

```ts
import { ref } from 'vue'
import { useEditableDocument } from '@curlytail/pegboard/json'

interface Widget {
  id: string
  title: string
}

const widget = ref<Widget>({ id: 'card', title: 'Hi' })
const { text, parseError, apply, edit, undo, redo } = useEditableDocument<Widget>({
  current: () => widget.value,
  write: (next) => (widget.value = next),
  check: (next) => (next.id !== widget.value.id ? 'The id stays the same' : undefined),
})
```

## Where things are

- `components/JsonEditor/` is the component, with `scripts/editorTheme.ts` (its colours, the JSON's and the editor's
  around it; the gutter is on the background, `--ui-bg`, so a line scrolled sideways passes under its numbers) and
  `scripts/locateInJson.ts` (where an object's `"id": …` is in the text, so an issue is underlined there and
  `reveal(id)` selects it).
- `scripts/` holds the document a `JsonEditor` edits, kept apart from the editor: `useEditableDocument.ts`, and
  `useHistory.ts`, the undo it keeps.
- Its types are in `src/types/json.ts`: the component's (`JsonEditorProps`, `JsonEditorEmits`, `JsonEditorExposed`,
  `JsonIssue`, `JsonIssueSeverity`) and the document's (`UseEditableDocumentOptions`, `EditableDocument`,
  `ApplyOptions`, `History`, `UseHistoryOptions`, `RecordOptions`). Each takes the document's type
  (`useEditableDocument<Widget>(…)`), and is `JsonDocument` (`unknown`) when it isn't given.
