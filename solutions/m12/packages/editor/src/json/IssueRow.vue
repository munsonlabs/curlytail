<script setup>
/** One issue: what's wrong, where (its node, its variant), and whether it's only a warning. Picking it picks its node. */
defineProps({ issue: { type: Object, required: true } })
defineEmits(['pick'])
</script>

<template>
  <li class="issue-row" :class="{ 'is-warning': issue.severity === 'warning' }">
    <button v-if="issue.nodeId" type="button" class="issue-row-node" @click="$emit('pick', issue.nodeId)">{{ issue.nodeId }}</button>
    <span v-if="issue.variant" class="issue-row-variant">{{ issue.variant }}</span>
    <span class="issue-row-message">{{ issue.message }}</span>
  </li>
</template>

<style scoped>
.issue-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
  color: #b91c1c;
}
.issue-row.is-warning {
  color: #a16207;
}
.issue-row-node {
  padding: 0 6px;
  border: 1px solid currentColor;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: 0.8rem ui-monospace, monospace;
  cursor: pointer;
}
.issue-row-variant {
  font-size: 0.8rem;
  font-style: italic;
}
</style>
