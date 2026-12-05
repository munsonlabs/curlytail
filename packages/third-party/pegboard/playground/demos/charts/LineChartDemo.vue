<script setup lang="ts">
import { LineChart, type ChartItem, type ChartSeries } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const WEEKS: ChartItem[] = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10'].map((label, index) => ({
  label,
  value: [3200, 3540, 3310, 3890, 4210, 4050, 4620, 4980, 4760, 5310][index],
}))
const DEVICES: ChartSeries[] = [
  { key: 'phone', label: 'Phone' },
  { key: 'desktop', label: 'Desktop' },
  { key: 'tablet', label: 'Tablet' },
]
const BY_DEVICE: ChartItem[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'].map((label, index) => ({
  label,
  phone: [520, 580, 640, 610, 720, 790, 860][index],
  desktop: [410, 430, 400, 450, 470, 440, 480][index],
  tablet: [120, 110, 140, 130, 150, 160, 150][index],
}))
const LOAD: ChartItem[] = [0, 5, 10, 20, 40, 60, 90, 120].map((label, index) => ({
  label,
  value: [0.4, 0.42, 0.45, 0.52, 0.61, 0.66, 0.74, 0.79][index],
}))
const GAPS: ChartItem[] = ['1', '2', '3', '4', '5', '6', '7', '8'].map((label, index) => ({
  label,
  value: [14, 18, null, null, 22, 19, null, 25][index],
}))
const seconds = (value: number) => `${value}s`
const users = (value: number) => `${value} users`
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Series">
      <SpecimenItem label="One">
        <LineChart label="Readers by week" :items="WEEKS" class="line-chart-demo" />
      </SpecimenItem>
      <SpecimenItem label="Several, with a legend">
        <LineChart label="Readers by device" :items="BY_DEVICE" :series="DEVICES" class="line-chart-demo" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Variants">
      <SpecimenItem label="Area">
        <LineChart label="Readers by week" :items="WEEKS" area class="line-chart-demo" />
      </SpecimenItem>
      <SpecimenItem label="Numbers across, formatted">
        <LineChart label="Load time by users" :items="LOAD" :format="seconds" :format-label="users" class="line-chart-demo" />
      </SpecimenItem>
      <SpecimenItem label="Gaps where there’s no value">
        <LineChart label="Orders by day" :items="GAPS" class="line-chart-demo" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="States">
      <SpecimenItem label="Loading">
        <LineChart label="Readers by week" loading class="line-chart-demo" />
      </SpecimenItem>
      <SpecimenItem label="Empty">
        <LineChart label="Readers by week" :items="[]" class="line-chart-demo" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.line-chart-demo {
  --line-chart-height: 13rem;
  width: min(24rem, 80vw);
}
</style>
