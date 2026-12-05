<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { useLabels } from '../../../composables/useLabels'
import type { Issue, IssueListProps } from './scripts/IssueList.types'

withDefaults(defineProps<IssueListProps>(), {
  items: () => [],
})
const emit = defineEmits<{
  pick: [issue: Issue]
}>()
const labels = useLabels()
</script>

<template>
  <ul v-if="items.length" data-slot="root" :class="['issue-list', ui?.root]">
    <li v-for="(issue, index) in items" :key="index" :data-severity="issue.severity === 'warning' ? 'warning' : 'error'" class="issue-list-row">
      <component
        :is="issue.target ? 'button' : 'span'"
        :type="issue.target ? 'button' : undefined"
        data-slot="item"
        :class="['issue-list-item', ui?.item]"
        @click="issue.target && emit('pick', issue)"
      >
        <BaseIcon
          :name="issue.severity === 'warning' ? 'i-lucide-triangle-alert' : 'i-lucide-circle-alert'"
          data-slot="itemIcon"
          :class="['issue-list-item-icon', ui?.itemIcon]"
        />
        <span
          ><code v-if="issue.target" data-slot="itemTarget" :class="['issue-list-item-target', ui?.itemTarget]">{{ issue.target }}</code>
          {{ issue.message }}</span
        >
      </component>
    </li>
  </ul>
  <p v-else data-slot="none" :class="['issue-list-none', ui?.none]">
    <BaseIcon name="i-lucide-circle-check" data-slot="noneIcon" :class="['issue-list-none-icon', ui?.noneIcon]" />{{ none ?? labels.issueListNone }}
  </p>
</template>

<style scoped src="./styles/IssueList.css"></style>
