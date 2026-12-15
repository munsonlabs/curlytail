<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch } from 'vue'
import { BaseFormField } from '@curlytail/pegboard'
import type { JsonIssue } from '@munsonlabs/jsonpad'
import '../editorIcons'
import { definitionFrom, jsonOf } from './jsonText'
import { useStudio } from '../state/createStudio'

// CodeMirror loads with the first JSON shown, not with the page.
const JsonEditor = defineAsyncComponent(() => import('@munsonlabs/jsonpad').then((jsonpad) => jsonpad.JsonEditor))

const studio = useStudio()
const text = ref(jsonOf(studio.selected))
const error = ref<string>()

// Left alone when it already says the widget, so what's being typed is never rewritten under the cursor.
watch(
  () => studio.selected,
  (selected) => {
    const typed = definitionFrom(text.value).definition
    if (typed && jsonOf(typed) === jsonOf(selected)) return
    text.value = jsonOf(selected)
    error.value = undefined
  },
)

const underlined = computed((): JsonIssue[] =>
  studio.issues.map((issue) => ({ id: issue.nodeId, message: issue.message, severity: issue.severity ?? 'error' })),
)

function edit(typed: string) {
  text.value = typed
  const { definition, error: why } = definitionFrom(text.value)
  error.value = why
  if (definition && jsonOf(definition) !== jsonOf(studio.selected)) studio.apply(definition)
}
</script>

<template>
  <div class="json-panel">
    <BaseFormField class="json-panel-body" :error="error" :ui="{ container: 'json-panel-field', error: 'json-panel-error' }">
      <div class="json-panel-code">
        <JsonEditor class="json-panel-text" label="The widget as JSON" :issues="underlined" :model-value="text" @update:model-value="edit" />
      </div>
    </BaseFormField>
  </div>
</template>

<style scoped>
.json-panel,
.json-panel-body,
.json-panel-field {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.json-panel-body {
  padding: 0.75rem;
}

/* jsonpad reads Nuxt UI's variables: these are pegboard's. */
.json-panel-code {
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
  flex: 1;
  min-height: 12rem;
}
</style>
