<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BasePopover, BaseTooltip, IssueList, plural } from '@curlytail/pegboard'
import type { Issue } from '@curlytail/pegboard'
import { issueNode, listedIssues } from './listedIssues'
import { useStudio } from '../state/createStudio'

const studio = useStudio()
const errors = computed(() => studio.issues.filter((issue) => issue.severity !== 'warning').length)
const warnings = computed(() => studio.issues.length - errors.value)
const counted = (count: number, what: string) => `${count} ${what}${count === 1 ? '' : 's'}`
const tip = computed(() => (studio.issues.length ? `${counted(errors.value, 'error')}, ${counted(warnings.value, 'warning')}` : 'No issues'))

function pick(issue: Issue) {
  const nodeId = issueNode(issue)
  studio.selectNode(nodeId)
  if (nodeId) void studio.showInJson(nodeId)
}
</script>

<template>
  <BasePopover :content="{ align: 'end' }">
    <BaseTooltip :text="tip">
      <BaseButton
        class="issues-button"
        data-tour="issues"
        :icon="errors ? 'i-lucide-circle-alert' : warnings ? 'i-lucide-triangle-alert' : 'i-lucide-circle-check'"
        :label="studio.issues.length ? String(studio.issues.length) : undefined"
        :color="errors ? 'error' : warnings ? 'warning' : 'neutral'"
        :variant="studio.issues.length ? 'soft' : 'ghost'"
        :aria-label="tip"
      />
    </BaseTooltip>
    <template #content>
      <div class="issues-button-list">
        <IssueList :items="listedIssues(studio.issues)" none="No issues: it draws as written." @pick="pick" />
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
