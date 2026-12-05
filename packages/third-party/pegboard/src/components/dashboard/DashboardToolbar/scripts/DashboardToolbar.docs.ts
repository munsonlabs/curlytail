import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A second row under a navbar: filters, tabs, a view’s choices, scrolled sideways when they don’t fit. In a page’s panel it’s a plain row, the panel its surface; on the stage of a floating or inset dashboard each end is a pill, as a toolbar over a canvas is; on a flush one, a strip over a hairline.',
  props: { ui: 'Classes for its parts: `root`, `left`, `right`.' },
  slots: { default: 'At its start (or `left`).', left: 'At its start.', right: 'At its end.' },
  cssVariables: {
    '--dashboard-toolbar-height': 'Its least height: 2.75rem.',
    '--dashboard-toolbar-padding-inline': 'Its padding at each end.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseTabs, DashboardToolbar } from '@munsonlabs/pegboard'

const view = ref('all')
const views = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
]
</script>

<template>
  <DashboardToolbar>
    <template #left><BaseTabs v-model="view" :items="views" :content="false" size="xs" label="Show" /></template>
    <template #right><BaseButton label="Filter" icon="i-lucide-sliders-horizontal" color="neutral" variant="ghost" size="sm" /></template>
  </DashboardToolbar>
</template>`,
}
