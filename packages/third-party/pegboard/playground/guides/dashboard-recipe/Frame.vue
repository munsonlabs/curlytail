<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  BaseButton,
  DashboardGroup,
  DashboardPageHeader,
  DashboardPanel,
  DashboardSidebar,
  UserItem,
  type DashboardNavItem,
} from '@munsonlabs/pegboard'

const current = ref('Overview')
const page = (label: string, icon: string): DashboardNavItem => ({ label, icon, active: current.value === label })
const nav = computed(() => [page('Overview', 'i-lucide-house'), page('Stories', 'i-lucide-newspaper'), page('Readers', 'i-lucide-users')])
</script>

<template>
  <div class="newsroom">
    <DashboardGroup storage-key="newsroom">
      <DashboardSidebar :items="nav" resizable collapsible mobile="tabs" @select="(item) => (current = item.label)">
        <template #footer><UserItem name="Ada Lovelace" description="ada@example.com" /></template>
      </DashboardSidebar>

      <DashboardPanel id="page">
        <DashboardPageHeader :title="current" description="How the newsroom is doing.">
          <template #actions><BaseButton icon="i-lucide-plus" label="New story" color="neutral" /></template>
        </DashboardPageHeader>
      </DashboardPanel>
    </DashboardGroup>
  </div>
</template>

<style scoped>
/* The dashboard takes the whole height it's given: give its parent the page's height (`height: 100dvh`). */
.newsroom {
  height: 100%;
}
</style>
