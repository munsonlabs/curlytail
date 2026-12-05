<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  BaseButton,
  DashboardGroup,
  DashboardPageHeader,
  DashboardPanel,
  DashboardSidebar,
  Sparkline,
  StatGrid,
  StatTile,
  UserItem,
  type DashboardNavItem,
  type StatTileChange,
} from '@munsonlabs/pegboard'

const current = ref('Overview')
const page = (label: string, icon: string): DashboardNavItem => ({ label, icon, active: current.value === label })
const nav = computed(() => [page('Overview', 'i-lucide-house'), page('Stories', 'i-lucide-newspaper'), page('Readers', 'i-lucide-users')])

interface Stat {
  label: string
  value: string
  change: StatTileChange
  trend: number[]
}
const STATS: Stat[] = [
  { label: 'Readers', value: '48,210', change: { value: '12%', direction: 'up' }, trend: [31, 34, 33, 38, 41, 40, 48] },
  { label: 'Stories', value: '86', change: { value: '4%', direction: 'down' }, trend: [92, 90, 91, 88, 87, 89, 86] },
  { label: 'Minutes read', value: '3.4', change: { value: '0%', direction: 'flat' }, trend: [3.3, 3.5, 3.4, 3.4, 3.3, 3.5, 3.4] },
]
</script>

<template>
  <div class="newsroom">
    <DashboardGroup storage-key="newsroom">
      <DashboardSidebar :items="nav" resizable collapsible mobile="tabs" @select="(item) => (current = item.label)">
        <template #footer><UserItem name="Ada Lovelace" description="ada@example.com" /></template>
      </DashboardSidebar>

      <DashboardPanel id="page">
        <div class="newsroom-page">
          <DashboardPageHeader :title="current" description="How the newsroom is doing.">
            <template #actions><BaseButton icon="i-lucide-plus" label="New story" color="neutral" /></template>
          </DashboardPageHeader>

          <StatGrid min="12rem">
            <StatTile
              v-for="stat in STATS"
              :key="stat.label"
              :label="stat.label"
              :value="stat.value"
              :change="stat.change"
              comparison="from last week"
            >
              <template #chart><Sparkline :values="stat.trend" variant="area" :label="`${stat.label}, this week`" /></template>
            </StatTile>
          </StatGrid>
        </div>
      </DashboardPanel>
    </DashboardGroup>
  </div>
</template>

<style scoped>
/* The dashboard takes the whole height it's given: give its parent the page's height (`height: 100dvh`). */
.newsroom {
  height: 100%;
}
.newsroom-page {
  display: grid;
  align-content: start;
  gap: 1.25rem;
}
</style>
