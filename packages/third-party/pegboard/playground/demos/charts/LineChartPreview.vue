<script setup lang="ts">
import { EditorSurface, LineChart, type ChartItem, type ChartSeries } from '@munsonlabs/pegboard'

const DEVICES: ChartSeries[] = [
  { key: 'phone', label: 'Phone' },
  { key: 'desktop', label: 'Desktop' },
]
const BY_MONTH: ChartItem[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'].map((label, index) => ({
  label,
  phone: [520, 580, 640, 610, 720, 790, 860][index],
  desktop: [410, 430, 400, 450, 470, 440, 480][index],
}))
</script>

<template>
  <EditorSurface float class="line-chart-preview">
    <LineChart label="Readers by device" :items="BY_MONTH" :series="DEVICES" area class="line-chart-preview-chart" />
  </EditorSurface>
</template>

<style scoped>
.line-chart-preview {
  width: 28rem;
  padding: 1rem;
}
.line-chart-preview-chart {
  --line-chart-height: 14rem;
}
</style>
