<script setup>
import IssueRow from './IssueRow.vue'
import { useStudio } from '../state/createStudio.js'

/** What's wrong with the open widget, as validation says it; none, said as much. */
const studio = useStudio()
</script>

<template>
  <section class="issues-list">
    <h2 class="issues-list-title">Issues</h2>
    <p v-if="!studio.issues.length" class="issues-list-none">None: it draws as written.</p>
    <ul v-else class="issues-list-rows">
      <IssueRow v-for="(issue, index) in studio.issues" :key="index" :issue="issue" @pick="studio.selectNode" />
    </ul>
  </section>
</template>

<style scoped>
.issues-list-title {
  margin: 0 0 6px;
  font-size: 1rem;
}
.issues-list-none {
  margin: 0;
  color: #15803d;
}
.issues-list-rows {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
