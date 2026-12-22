<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import type { ComponentPublicInstance } from 'vue'
import { BaseAlert, BaseBadge, BaseCaption, EditorSection, IssueList } from '@curlytail/pegboard'
import type { Issue } from '@curlytail/pegboard'
import type { JsonEditorExposed, JsonIssue } from '@curlytail/pegboard/json'
import '../editorIcons'
import { issueNode, listedIssues } from './listedIssues'
import { useEditorState } from '../state/createEditor'

// CodeMirror loads with the first JSON shown, not with the page.
const JsonEditor = defineAsyncComponent(() => import('@curlytail/pegboard/json').then((json) => json.JsonEditor))

const editor = useEditorState()
const underlined = computed((): JsonIssue[] =>
  editor.issues.map((issue) => ({ id: issue.nodeId, message: issue.message, severity: issue.severity ?? 'error' })),
)
const keep = (box: Element | ComponentPublicInstance | null) => (editor.jsonBox = (box as JsonEditorExposed | null) ?? undefined)

function pick(issue: Issue) {
  const nodeId = issueNode(issue)
  editor.selectNode(nodeId)
  if (nodeId) editor.jsonBox?.reveal(nodeId)
}
</script>

<template>
  <div class="json-panel">
    <div class="json-panel-code">
      <JsonEditor
        :ref="keep"
        class="json-panel-text"
        label="The widget as JSON"
        :issues="underlined"
        :model-value="editor.text"
        @update:model-value="editor.edit"
      />
    </div>
    <BaseAlert
      v-if="editor.parseError"
      class="json-panel-error"
      color="error"
      variant="soft"
      icon="i-lucide-circle-alert"
      :title="editor.parseError"
    />
    <EditorSection class="json-panel-issues" label="Issues">
      <template #actions>
        <BaseBadge
          v-if="editor.issues.length"
          class="json-panel-count"
          :label="String(editor.issues.length)"
          :color="editor.issues.some((issue) => issue.severity !== 'warning') ? 'error' : 'warning'"
          variant="soft"
          size="sm"
        />
        <BaseCaption
          class="json-panel-state"
          :icon="editor.parseError ? 'i-lucide-circle-alert' : 'i-lucide-check'"
          :text="editor.parseError ? 'Not applied' : 'Applies as you type'"
        />
      </template>
      <IssueList :items="listedIssues(editor.issues)" none="None: it draws as written." @pick="pick" />
    </EditorSection>
  </div>
</template>

<style scoped>
.json-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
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

.json-panel-error {
  flex: none;
  margin: 0.5rem;
}

.json-panel-issues {
  flex: none;
  max-height: 11rem;
  overflow-y: auto;
  padding: 0.5rem 0.5rem 0.625rem;
  border-block-start: 1px solid var(--editor-border);
}
</style>
