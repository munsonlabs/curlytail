<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  BarChart,
  BaseButton,
  Card,
  DashboardGroup,
  DashboardPageHeader,
  DashboardPanel,
  DashboardSidebar,
  DataTable,
  Sparkline,
  StatGrid,
  StatTile,
  UserItem,
  type ChartItem,
  type DashboardNavItem,
  type DataTableColumn,
  type DataTableSort,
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

const READERS_BY_SECTION: ChartItem[] = [
  { label: 'News', value: 18400 },
  { label: 'Sport', value: 12100 },
  { label: 'Culture', value: 7300 },
  { label: 'Travel', value: 5900 },
]

const STORIES = [
  { id: 1, title: 'Harbour reopens after the storm', section: 'News', readers: 4820 },
  { id: 2, title: 'Late goal lifts the city', section: 'Sport', readers: 3910 },
  { id: 3, title: 'A gallery in a lighthouse', section: 'Culture', readers: 1240 },
  { id: 4, title: 'Night trains across the Alps', section: 'Travel', readers: 2210 },
]
const COLUMNS: DataTableColumn[] = [
  { key: 'title', label: 'Title', sortable: true },
  { key: 'section', label: 'Section', sortable: true },
  { key: 'readers', label: 'Readers', sortable: true, align: 'end' },
]
// Click a heading to sort by it; the table sorts its rows itself.
const sort = ref<DataTableSort>({ key: 'readers', direction: 'descending' })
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

          <div class="newsroom-row">
            <Card title="Readers by section" description="This week">
              <BarChart label="Readers by section" :items="READERS_BY_SECTION" class="newsroom-chart" />
            </Card>
            <Card title="Top stories" description="This week">
              <DataTable v-model:sort="sort" :items="STORIES" :columns="COLUMNS" caption="Top stories" size="sm" variant="none">
                <template #cell-readers="{ row }">{{ row.readers.toLocaleString() }}</template>
              </DataTable>
            </Card>
          </div>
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
  container-type: inline-size;
}
.newsroom-row {
  display: grid;
  gap: 1rem;
}
/* Side by side once the page is wide enough for both. */
@container (min-width: 40rem) {
  .newsroom-row {
    grid-template-columns: 1fr 1fr;
  }
}
.newsroom-chart {
  --bar-chart-height: 11rem;
}
</style>
