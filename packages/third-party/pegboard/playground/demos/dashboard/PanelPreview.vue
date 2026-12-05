<script setup lang="ts">
import { BaseButton, DashboardGroup, DashboardNavbar, DashboardPanel, DashboardToolbar } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="panel-preview">
    <DashboardGroup :persistent="false">
      <DashboardPanel>
        <template #header>
          <DashboardNavbar title="Customers" icon="i-lucide-users">
            <template #right><BaseButton icon="i-lucide-plus" label="New" color="neutral" /></template>
          </DashboardNavbar>
          <DashboardToolbar><span class="panel-preview-text">All · Active · Archived</span></DashboardToolbar>
        </template>
        <div class="panel-preview-box" />
      </DashboardPanel>
    </DashboardGroup>
  </div>
</template>

<style scoped>
.panel-preview {
  width: 30rem;
  height: 15rem;
  overflow: hidden;
  border-radius: var(--editor-radius-surface);
  box-shadow: var(--editor-shadow);
}
.panel-preview-text {
  font-size: 0.75rem;
  color: var(--editor-text-muted);
}
.panel-preview-box {
  flex: 1;
  border: 1px dashed var(--editor-border-strong);
  border-radius: var(--editor-radius-card);
}
</style>
