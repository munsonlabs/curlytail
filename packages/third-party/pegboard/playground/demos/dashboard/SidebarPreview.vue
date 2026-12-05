<script setup lang="ts">
import { DashboardGroup, DashboardNavbar, DashboardPanel, DashboardSidebar } from '@munsonlabs/pegboard'

const NAV = [
  { label: 'Home', icon: 'i-lucide-house', active: true },
  { label: 'Inbox', icon: 'i-lucide-inbox', badge: 4 },
  { label: 'Customers', icon: 'i-lucide-users' },
  { label: 'Reports', icon: 'i-lucide-chart-column' },
]
</script>

<template>
  <div class="sidebar-preview">
    <div class="sidebar-preview-frame">
      <DashboardGroup :persistent="false">
        <DashboardSidebar :items="NAV" label="Rail" />
        <DashboardPanel
          ><template #header><DashboardNavbar title="Home" /></template
        ></DashboardPanel>
      </DashboardGroup>
    </div>
    <div class="sidebar-preview-frame sidebar-preview-tabs">
      <DashboardGroup :persistent="false">
        <DashboardSidebar :items="NAV" mobile="tabs" label="Tabs" />
        <DashboardPanel
          ><template #header><DashboardNavbar title="Home" /></template
        ></DashboardPanel>
      </DashboardGroup>
    </div>
  </div>
</template>

<style scoped>
.sidebar-preview {
  display: flex;
  gap: 1.5rem;
  height: 16rem;
}
.sidebar-preview-frame {
  width: 12rem;
  overflow: hidden;
  border-radius: var(--editor-radius-surface);
  box-shadow: var(--editor-shadow);
}
.sidebar-preview-tabs {
  width: 18rem;
}
</style>
