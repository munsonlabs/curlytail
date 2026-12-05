<script setup lang="ts">
import {
  DashboardGroup,
  DashboardNavbar,
  DashboardPanel,
  DashboardSidebar,
  DashboardPageHeader,
  Sparkline,
  StatGrid,
  StatTile,
  UserItem,
} from '@munsonlabs/pegboard'
import { PERIODS } from './scripts/newsroom'

const STATS = [0, 2, 3].map((index) => PERIODS.week.stats[index])
const NAV = [
  { label: 'Overview', icon: 'i-lucide-house', active: true },
  { label: 'Stories', icon: 'i-lucide-newspaper', badge: 1 },
  { label: 'Readers', icon: 'i-lucide-users' },
  { label: 'Settings', icon: 'i-lucide-settings' },
]
</script>

<template>
  <div class="dashboard-preview">
    <DashboardGroup :persistent="false">
      <DashboardNavbar title="Overview" :toggle="false">
        <template #trailing><UserItem name="Ada Lovelace" /></template>
      </DashboardNavbar>
      <DashboardSidebar :items="NAV" />
      <DashboardPanel>
        <DashboardPageHeader as="h2" title="Newsroom" title-muted="this week" />
        <StatGrid variant="joined" min="6rem">
          <StatTile v-for="stat in STATS" :key="stat.label" :label="stat.label" :value="stat.value" :change="stat.change">
            <template #chart><Sparkline :values="stat.trend" variant="area" /></template>
          </StatTile>
        </StatGrid>
      </DashboardPanel>
    </DashboardGroup>
  </div>
</template>

<style scoped>
.dashboard-preview {
  width: 30rem;
  height: 16.5rem;
  overflow: hidden;
  border-radius: var(--editor-radius-surface);
  box-shadow: var(--editor-shadow);
}
</style>
