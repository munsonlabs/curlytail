import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "JSON, in CodeMirror: highlighted, folded by its brackets, with its own undo. Where the text doesn't parse is underlined, and so is each of `issues`, at the object whose `\"id\"` is its `id`. It fills its parent (`flex: 1`), and its colours are Nuxt UI's CSS variables (`--ui-primary`, `--ui-text`…), with fallbacks for a page without them; set them to pegboard's tokens around it.",
  props: {
    issues: '`{ id, message, severity }` each, underlined at the object whose `"id"` is `id`; `severity` is `error` or `warning`.',
    label: 'Its accessible name.',
    placeholder: "What shows while it's empty.",
    wrap: 'A line too long for the box wraps under itself, rather than scrolling sideways.',
  },
  models: { modelValue: 'The text. A change from outside replaces it, keeping the cursor, and stays out of its own undo.' },
  events: { ready: 'The CodeMirror `EditorView`, once it’s made.' },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { JsonEditor, type JsonIssue } from '@curlytail/pegboard/json'

const text = ref(JSON.stringify({ id: 'card', children: [{ id: 'title', text: 'Hi' }] }, null, 2))
const issues: JsonIssue[] = [{ id: 'title', message: 'Binds to nothing', severity: 'warning' }]
</script>

<template>
  <JsonEditor v-model="text" :issues="issues" label="The widget, as JSON" />
</template>`,
}
