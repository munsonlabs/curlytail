<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { BaseAlert, BaseCaption } from '@curlytail/pegboard'
import type { JsonIssue } from '@curlytail/pegboard/json'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import LayoutIssues from './LayoutIssues.vue'

// CodeMirror loads with the first JSON shown, not with the page.
const JsonEditor = defineAsyncComponent(() => import('@curlytail/pegboard/json').then((json) => json.JsonEditor))

const editor = useLayoutEditor()
const underlined = computed((): JsonIssue[] =>
  editor.issues.map((issue) => ({ id: issue.slot, message: issue.message, severity: issue.severity ?? 'error' })),
)
</script>

<template>
  <div class="json-panel">
    <BaseCaption
      :icon="editor.parseError ? 'i-lucide-circle-alert' : 'i-lucide-check'"
      :text="editor.parseError ? 'Not applied' : 'Applies as you type'"
    />
    <div class="json-panel-code">
      <JsonEditor
        class="json-panel-text"
        label="The layout as JSON"
        :issues="underlined"
        :model-value="editor.text"
        @update:model-value="editor.edit"
      />
    </div>
    <BaseAlert v-if="editor.parseError" color="error" variant="soft" icon="i-lucide-circle-alert" :title="editor.parseError" />
    <LayoutIssues />
  </div>
</template>

<style scoped>
.json-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.5rem;
  min-height: 0;
  padding: 0.75rem;
}

/* The JSON editor reads Nuxt UI's variables: these are pegboard's. */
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

.json-panel-text {
  flex: 1;
}
</style>
