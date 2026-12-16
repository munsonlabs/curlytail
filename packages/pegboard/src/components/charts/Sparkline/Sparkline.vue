<script setup lang="ts">
import { computed, useId, useTemplateRef } from 'vue'
import { useBoxSize } from '../../../composables/useBoxSize'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { formatChartValue, seriesColour } from '../../../utils/chartData'
import { sparklinePaths } from './scripts/sparklinePaths'
import type { SparklineProps } from './scripts/Sparkline.types'

const props = withDefaults(defineProps<SparklineProps>(), {
  variant: 'line',
  color: 1,
  format: formatChartValue,
})

const labels = useLabels()
const gradientId = useId()
const root = useTemplateRef('root')
const { width, height } = useBoxSize(root)
const drawn = computed(() =>
  width.value && height.value && props.values.length ? sparklinePaths(props.values, Math.floor(width.value), Math.floor(height.value)) : null,
)
const summary = computed(() => {
  if (!props.label) return undefined
  const [first, last] = [props.values[0], props.values.at(-1)]
  if (first === undefined || last === undefined) return props.label
  return fillLabel(labels.value.sparklineSummary, { label: props.label, first: props.format(first), last: props.format(last) })
})
</script>

<template>
  <span
    ref="root"
    data-slot="root"
    :class="['sparkline', ui?.root]"
    :data-variant="variant"
    :role="summary ? 'img' : undefined"
    :aria-label="summary"
    :aria-hidden="summary ? undefined : 'true'"
    :style="{ color: seriesColour(color) }"
  >
    <svg v-if="drawn" :width="Math.floor(width)" :height="Math.floor(height)" class="sparkline-svg" aria-hidden="true">
      <template v-if="variant === 'area'">
        <linearGradient :id="gradientId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" class="sparkline-area-top" />
          <stop offset="1" class="sparkline-area-bottom" />
        </linearGradient>
        <path data-slot="area" :class="['sparkline-area', ui?.area]" :d="drawn.area" :fill="`url(#${gradientId})`" />
      </template>
      <path data-slot="line" :class="['sparkline-line', ui?.line]" :d="drawn.line" />
      <circle v-if="dot" data-slot="dot" :class="['sparkline-dot', ui?.dot]" :cx="drawn.last.x" :cy="drawn.last.y" r="3" />
    </svg>
  </span>
</template>

<style scoped src="./styles/Sparkline.css"></style>
