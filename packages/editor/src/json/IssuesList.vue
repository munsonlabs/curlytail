<script setup lang="ts">
import { BaseEmpty } from '@curlytail/pegboard'
import IssueRow from './IssueRow.vue'
import { useStudio } from '../state/createStudio'

const studio = useStudio()
</script>

<template>
  <section class="issues-list">
    <BaseEmpty
      v-if="!studio.issues.length"
      class="issues-list-none"
      icon="i-lucide-circle-check"
      description="None: it draws as written."
      variant="none"
      size="sm"
    />
    <ul v-else class="issues-list-rows">
      <IssueRow v-for="(issue, index) in studio.issues" :key="index" :issue="issue" @pick="studio.selectNode" />
    </ul>
  </section>
</template>

<style scoped>
.issues-list {
  padding: 0.375rem 0.75rem;
}
</style>
