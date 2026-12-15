<script setup lang="ts">
import type { Problem } from '@curlytail/core'
import { BaseBadge, BaseButton } from '@curlytail/pegboard'

defineProps<{ issue: Problem }>()
defineEmits<{ pick: [nodeId: string] }>()
</script>

<template>
  <li class="issue-row" :class="{ 'is-warning': issue.severity === 'warning' }">
    <BaseBadge
      class="issue-row-severity"
      size="sm"
      variant="soft"
      :color="issue.severity === 'warning' ? 'warning' : 'error'"
      :label="issue.severity === 'warning' ? 'Warning' : 'Error'"
    />
    <span class="issue-row-message">{{ issue.message }}</span>
    <span v-if="issue.nodeId || issue.variant" class="issue-row-where">
      <BaseButton
        v-if="issue.nodeId"
        class="issue-row-node"
        :label="issue.nodeId"
        :title="`Pick ${issue.nodeId}`"
        size="xs"
        color="neutral"
        variant="link"
        @click="$emit('pick', issue.nodeId)"
      />
      <span v-if="issue.variant" class="issue-row-variant">in the “{{ issue.variant }}” variant</span>
    </span>
  </li>
</template>

<style scoped>
.issue-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 0.25rem 0.5rem;
  align-items: baseline;
  padding-block: 0.375rem;
}

.issue-row-where {
  display: flex;
  grid-column: 2;
  flex-wrap: wrap;
  gap: 0.375rem;
  align-items: center;
}
</style>
