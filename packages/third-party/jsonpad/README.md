<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Jsonpad">

# @munsonlabs/jsonpad

</div>

A JSON editor for Vue, in CodeMirror. It's highlighted and folded by its brackets, and has its own undo. Where the text
doesn't parse is underlined, and so are your own issues, at the object they're about.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { JsonEditor, type JsonIssue } from '@munsonlabs/jsonpad'

const text = ref(JSON.stringify(value, null, 2))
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

## The document behind it

`useEditableDocument({ current, write, check? })` is one JSON document edited two ways, with undo across both.
`current()` is the document now, and `write(next)` puts a new one in its place.

- An app's own controls change it with `apply(next)`, one undo step each. `{ record: false }` records no step, as for a
  drag's later moves.
- Typing its JSON changes it with `edit(text)`. The text is taken whenever it parses and `check(next)` finds nothing
  wrong, and a burst of typing is one step.

It answers `text`, `parseError`, `apply`, `edit`, `undo`, `redo` and its `history`. `text` follows the document, except
while it's being typed, so the cursor stays. A studio can edit a widget with it, and a layout editor a layout.

`useHistory({ limit?, settle? })` is the undo inside it, exported for any document a page keeps (a library's theme, say).
It has `record(before, { burst? })`, `undo(current)`, `redo(current)`, `clear()`, `canUndo` and `canRedo`. A burst
records at most once per `settle` ms.

```ts
import { ref } from 'vue'
import { useEditableDocument } from '@munsonlabs/jsonpad'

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

It fills its parent (`flex: 1`). Its colours are [Nuxt UI](https://ui.nuxt.com)'s CSS variables (`--ui-primary`,
`--ui-text`…), so it follows the app's theme and light or dark mode. It has fallbacks for a page without them.

## TypeScript

Jsonpad is written in TypeScript and ships its declarations beside its build (`dist/index.d.mts`, in its `exports`'
`types`), with the types its component and composables take and give:

```ts
import type { EditableDocument, History, JsonEditorExposed, JsonEditorProps, JsonIssue } from '@munsonlabs/jsonpad'
```

- The component's: `JsonEditorProps`, `JsonEditorEmits`, `JsonEditorExposed` (what its template ref has, `reveal`),
  `JsonIssue` and `JsonIssueSeverity`.
- The composables': `UseEditableDocumentOptions`, `EditableDocument`, `ApplyOptions`, `UseHistoryOptions`,
  `History` and `RecordOptions`. Each takes the document's type (`useEditableDocument<Widget>(…)`), and is
  `JsonDocument` (`unknown`) when it isn't given.

They're all in `src/types.ts`. In `src/`, everything, types too, is imported by a relative path, since an app may read
jsonpad's source (its `source` export condition). `npm run check` checks the types too, with `vp check` for the
scripts and `vue-tsc` for the component.
