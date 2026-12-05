<script setup lang="ts">
import { EditorPanelHead, EditorSurface, IssueList, type Issue } from '@munsonlabs/pegboard'

const ISSUES: Issue[] = [
  { severity: 'error', message: 'Needs a title.', target: '#headline' },
  { severity: 'error', message: 'This binding reads a field the data doesn’t have.', target: '#byline' },
  { severity: 'warning', message: 'An empty list draws nothing.' },
]
</script>

<template>
  <EditorSurface float class="issues-preview">
    <EditorPanelHead icon="i-lucide-circle-alert" label="Issues" />
    <IssueList :items="ISSUES" class="issues-preview-list" />
  </EditorSurface>
</template>

<style scoped>
.issues-preview {
  width: 22rem;
}
.issues-preview-list {
  padding: 0.5rem;
}
</style>
