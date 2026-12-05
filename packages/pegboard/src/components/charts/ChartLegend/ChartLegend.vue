<script setup lang="ts">
import { useLabels } from '../../../composables/useLabels'
import { seriesColour } from '../../../utils/chartData'
import type { ChartLegendProps } from './scripts/ChartLegend.types'

withDefaults(defineProps<ChartLegendProps>(), {
  mark: 'square',
})
const labels = useLabels()
</script>

<template>
  <ul data-slot="root" :class="['chart-legend', ui?.root]" :data-mark="mark" :aria-label="label ?? labels.chartLegend">
    <li v-for="item in items" :key="item.label" data-slot="item" :class="['chart-legend-item', ui?.item]">
      <span data-slot="key" :class="['chart-legend-key', ui?.key]" :style="{ background: seriesColour(item.color) }" />
      <span data-slot="label" :class="['chart-legend-label', ui?.label]">{{ item.label }}</span>
    </li>
  </ul>
</template>

<style scoped src="./styles/ChartLegend.css"></style>
