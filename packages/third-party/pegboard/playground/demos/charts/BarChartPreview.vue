<script setup lang="ts">
import { BarChart, EditorSurface, type ChartItem, type ChartSeries } from '@munsonlabs/pegboard'

const CHANNELS: ChartSeries[] = [
  { key: 'search', label: 'Search' },
  { key: 'social', label: 'Social' },
]
const BY_MONTH: ChartItem[] = [
  { label: 'Jan', search: 420, social: 260 },
  { label: 'Feb', search: 480, social: 310 },
  { label: 'Mar', search: 510, social: 290 },
  { label: 'Apr', search: 590, social: 350 },
  { label: 'May', search: 640, social: 410 },
  { label: 'Jun', search: 610, social: 460 },
]
</script>

<template>
  <EditorSurface float class="bar-chart-preview">
    <BarChart label="Visitors by channel" :items="BY_MONTH" :series="CHANNELS" class="bar-chart-preview-chart" />
  </EditorSurface>
</template>

<style scoped>
.bar-chart-preview {
  width: 28rem;
  padding: 1rem;
}
.bar-chart-preview-chart {
  --bar-chart-height: 14rem;
}
</style>
