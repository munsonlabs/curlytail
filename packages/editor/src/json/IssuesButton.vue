<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BasePopover, BaseTooltip, IssueList, plural } from '@curlytail/pegboard'
import type { Issue } from '@curlytail/pegboard'
import { issueNode, listedIssues } from './listedIssues'
import { useEditor } from '../state/createEditor'

const editor = useEditor()
const errors = computed(() => editor.issues.filter((issue) => issue.severity !== 'warning').length)
const warnings = computed(() => editor.issues.length - errors.value)
const tip = computed(() => (editor.issues.length ? `${plural(errors.value, 'error')}, ${plural(warnings.value, 'warning')}` : 'No issues'))

const pick = (issue: Issue) => editor.selectNode(issueNode(issue))
</script>

<template>
  <BasePopover :content="{ align: 'end' }">
    <BaseTooltip :text="tip">
      <BaseButton
        class="issues-button"
        data-tour="issues"
        :icon="errors ? 'i-lucide-circle-alert' : warnings ? 'i-lucide-triangle-alert' : 'i-lucide-circle-check'"
        :label="editor.issues.length ? String(editor.issues.length) : undefined"
        :color="errors ? 'error' : warnings ? 'warning' : 'neutral'"
        :variant="editor.issues.length ? 'soft' : 'ghost'"
        :aria-label="tip"
      />
    </BaseTooltip>
    <template #content>
      <div class="issues-button-list">
        <IssueList :items="listedIssues(editor.issues)" none="No issues: it draws as written." @pick="pick" />
      </div>
    </template>
  </BasePopover>
</template>

<style scoped>
.issues-button-list {
  width: min(24rem, calc(100vw - 2rem));
  max-height: 60vh;
  overflow-y: auto;
  padding: 0.5rem;
}
</style>
