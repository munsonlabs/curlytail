<script setup lang="ts">
import { ref } from 'vue'
import { EditorSurface } from '@curlytail/pegboard'
import { JsonEditor, type JsonIssue } from '@curlytail/pegboard/json'

const text = ref(
  JSON.stringify(
    {
      id: 'card',
      type: 'stack',
      children: [
        { id: 'title', type: 'text', text: '{{ item.title }}' },
        { id: 'photo', type: 'image' },
      ],
    },
    null,
    2,
  ),
)
const issues: JsonIssue[] = [{ id: 'photo', message: 'An image needs its src', severity: 'warning' }]
</script>

<template>
  <EditorSurface class="json-editor-demo">
    <JsonEditor v-model="text" :issues="issues" label="The widget, as JSON" />
  </EditorSurface>
</template>

<style scoped>
/* The editor reads Nuxt UI's variables: these are pegboard's. */
.json-editor-demo {
  --ui-primary: var(--editor-primary);
  --ui-success: var(--editor-success);
  --ui-warning: var(--editor-warning);
  --ui-text: var(--editor-text);
  --ui-text-highlighted: var(--editor-text);
  --ui-text-muted: var(--editor-text-muted);
  --ui-text-dimmed: var(--editor-text-dimmed);
  --ui-bg: var(--editor-surface);
  --ui-bg-elevated: var(--editor-field);
  --ui-border: var(--editor-border);
  --font-mono: var(--editor-font-mono);
  --font-sans: var(--editor-font-sans);
  display: flex;
  width: min(32rem, 100%);
  height: 18rem;
}
</style>
