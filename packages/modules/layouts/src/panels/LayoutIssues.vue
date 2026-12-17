<script setup lang="ts">
import { computed } from 'vue'
import { EditorSection, IssueList } from '@curlytail/pegboard'
import type { Issue } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'

const editor = useLayoutEditor()
const listed = computed((): Issue[] => editor.issues.map(({ message, severity, slot }) => ({ message, severity, target: slot && `#${slot}` })))
const pick = (issue: Issue) => issue.target && (editor.selected = issue.target.slice(1))
</script>

<template>
  <EditorSection class="layout-issues" :label="listed.length ? `Issues · ${listed.length}` : 'Issues'">
    <IssueList :items="listed" none="None: it draws as written." @pick="pick" />
  </EditorSection>
</template>

<style scoped>
.layout-issues {
  flex: none;
  max-height: 11rem;
  overflow-y: auto;
}
</style>
