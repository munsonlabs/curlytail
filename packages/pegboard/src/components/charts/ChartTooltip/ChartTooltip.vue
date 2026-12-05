<script setup lang="ts">
import { seriesColour } from '../../../utils/chartData'
import type { ChartTooltipProps } from './scripts/ChartTooltip.types'

withDefaults(defineProps<ChartTooltipProps>(), {
  side: 'end',
})
</script>

<template>
  <div data-slot="root" :class="['chart-tooltip', ui?.root]" :data-side="side" :style="{ left: `${x}px`, top: `${y}px` }" aria-hidden="true">
    <p data-slot="title" :class="['chart-tooltip-title', ui?.title]">{{ title }}</p>
    <ul class="chart-tooltip-items">
      <li v-for="item in items" :key="item.label" data-slot="item" :class="['chart-tooltip-item', ui?.item]">
        <span data-slot="key" :class="['chart-tooltip-key', ui?.key]" :style="{ background: seriesColour(item.color) }" />
        <strong data-slot="value" :class="['chart-tooltip-value', ui?.value]">{{ item.value }}</strong>
        <span v-if="item.label" data-slot="label" :class="['chart-tooltip-label', ui?.label]">{{ item.label }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped src="./styles/ChartTooltip.css"></style>
