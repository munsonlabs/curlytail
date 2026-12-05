<script setup lang="ts">
import { Sparkline, StatGrid, StatTile, type StatTileChange, type StatTileProps } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VARIANTS: NonNullable<StatTileProps['variant']>[] = ['outline', 'subtle', 'plain']
const UP: StatTileChange = { value: '12%', direction: 'up' }
const DOWN: StatTileChange = { value: '3.1%', direction: 'down' }
const FLAT: StatTileChange = { value: '0%', direction: 'flat' }
const COST_DOWN: StatTileChange = { value: '£120', direction: 'down', good: 'down' }
const COST_UP: StatTileChange = { value: '£80', direction: 'up', good: 'down' }
const TREND = [8, 9, 7, 10, 12, 11, 14]
const STATS = [
  { label: 'Readers', value: '12,480', change: UP, trend: TREND },
  { label: 'Subscribers', value: '3,204', change: DOWN, trend: [12, 11, 12, 10, 9, 10, 8] },
  { label: 'Stories', value: '86', change: FLAT, trend: [5, 6, 5, 6, 5, 6, 5] },
  { label: 'Hosting', value: '£1,840', change: COST_DOWN, trend: [14, 13, 13, 12, 11, 11, 10] },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Changes">
      <SpecimenItem label="Up, good"><StatTile label="Readers" value="12,480" :change="UP" class="stat-demo" /></SpecimenItem>
      <SpecimenItem label="Down, bad"><StatTile label="Subscribers" value="3,204" :change="DOWN" class="stat-demo" /></SpecimenItem>
      <SpecimenItem label="Flat"><StatTile label="Stories" value="86" :change="FLAT" class="stat-demo" /></SpecimenItem>
      <SpecimenItem label="Down, good (a cost)"><StatTile label="Hosting" value="£1,840" :change="COST_DOWN" class="stat-demo" /></SpecimenItem>
      <SpecimenItem label="Up, bad (a cost)"><StatTile label="Images" value="£460" :change="COST_UP" class="stat-demo" /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Variants" :items="VARIANTS">
      <template #item="{ item }">
        <StatTile :variant="item" label="Readers" value="12,480" :change="UP" comparison="vs last week" icon="i-lucide-users" class="stat-demo" />
      </template>
    </SpecimenRow>

    <SpecimenRow label="With a chart under it (a sparkline in its slot)">
      <StatTile label="Readers" value="12,480" :change="UP" comparison="vs last week" class="stat-demo">
        <template #chart>
          <svg viewBox="0 0 100 24" class="stat-demo-chart" aria-hidden="true">
            <polyline points="0,20 15,16 30,18 45,10 60,12 75,6 100,4" fill="none" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </template>
      </StatTile>
    </SpecimenRow>

    <SpecimenRow label="How a change is drawn">
      <SpecimenItem label="badge, the default"
        ><StatTile label="Readers" value="12,480" :change="UP" comparison="vs last week" class="stat-demo"
      /></SpecimenItem>
      <SpecimenItem label="text"
        ><StatTile label="Readers" value="12,480" :change="UP" comparison="vs last week" change-style="text" class="stat-demo"
      /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="With a chart beside it (chart: side)">
      <StatTile label="Readers" value="12,480" :change="UP" comparison="vs last week" chart="side" class="stat-demo-wide">
        <template #chart><Sparkline :values="TREND" variant="area" /></template>
      </StatTile>
    </SpecimenRow>

    <SpecimenRow label="A row of them: a StatGrid">
      <StatGrid class="stat-demo-grid">
        <StatTile label="Readers" value="12,480" :change="UP" comparison="vs last week" />
        <StatTile label="Subscribers" value="3,204" :change="DOWN" comparison="vs last week" />
        <StatTile label="Stories" value="86" :change="FLAT" comparison="vs last week" />
        <StatTile label="Hosting" value="£1,840" :change="COST_DOWN" comparison="vs last month" />
      </StatGrid>
    </SpecimenRow>
    <SpecimenRow label="Joined: one panel, a hairline between each tile, however they wrap">
      <StatGrid variant="joined" min="12rem" class="stat-demo-grid">
        <StatTile v-for="stat in STATS" :key="stat.label" v-bind="stat" comparison="vs last week" chart="side">
          <template #chart><Sparkline :values="stat.trend" variant="area" /></template>
        </StatTile>
      </StatGrid>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.stat-demo {
  width: 13rem;
}
.stat-demo-wide {
  width: 20rem;
}
.stat-demo-chart {
  display: block;
  width: 100%;
  height: 1.5rem;
}
.stat-demo-grid {
  width: 56rem;
  max-width: 100%;
}
</style>
