import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'The button that folds its group’s sidebar to its rail and opens it again; there only while the sidebar can fold.',
  props: {
    side: 'Which side the sidebar is on, for its icon.',
    ui: 'Classes for its parts: `base`.',
  },
  howItWorks: [
    'It finds the sidebar through its `DashboardGroup`, so it can be anywhere in it: the navbar draws one (`toggle`), the sidebar’s head can too.',
  ],
  usage: `<script setup lang="ts">
import { DashboardGroup, DashboardPanel, DashboardSidebar, DashboardSidebarCollapse } from '@munsonlabs/pegboard'
</script>

<template>
  <DashboardGroup>
    <DashboardSidebar :items="[{ label: 'Home', icon: 'i-lucide-house' }]" collapsible />
    <DashboardPanel>
      <DashboardSidebarCollapse />
    </DashboardPanel>
  </DashboardGroup>
</template>`,
}
