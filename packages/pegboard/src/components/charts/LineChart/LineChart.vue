<script setup lang="ts">
import { computed, useId, useTemplateRef } from 'vue'
import ChartFrame from '../ChartFrame/ChartFrame.vue'
import { useBoxSize } from '../../../composables/useBoxSize'
import { useChartCursor } from '../../../composables/useChartCursor'
import { useLabels } from '../../../composables/useLabels'
import { chartSummary, formatChartValue, readingsAt, resolveSeries, seriesColour } from '../../../utils/chartData'
import { tooltipSide, tooltipY } from '../../../utils/chartGeometry'
import { LABEL_GAP, lineLayout, nearestIndex } from './scripts/lineLayout'
import type { LineChartProps } from './scripts/LineChart.types'
import type { ChartFrameProps } from '../ChartFrame/scripts/ChartFrame.types'

const props = withDefaults(defineProps<LineChartProps>(), {
  items: () => [],
  format: formatChartValue,
  formatLabel: formatChartValue,
  gridlines: true,
})

const labels = useLabels()
const resolved = computed(() => resolveSeries(props.series))
const { active, point, onKeydown, onFocus, onLeave } = useChartCursor(computed(() => props.items.length))
const summary = computed(
  () =>
    props.summary ??
    chartSummary(labels.value.chartLineSummary, labels.value.chartSeriesSummary, props.label, props.items, resolved.value, props.format),
)

const gradientId = useId()
const frame = useTemplateRef('frame')
const { width, height } = useBoxSize(() => frame.value?.plot)
const drawn = computed(() => {
  if (!width.value || !height.value || !props.items.length) return null
  return lineLayout({
    width: Math.floor(width.value),
    height: Math.floor(height.value),
    items: props.items,
    series: resolved.value,
    area: props.area,
    format: props.format,
    formatLabel: props.formatLabel,
  })
})

const activePoints = computed(() => {
  if (active.value === null || !drawn.value) return []
  const x = drawn.value.xs[active.value]
  return drawn.value.points[active.value].flatMap((y, index) =>
    y === null ? [] : [{ x, y, color: resolved.value[index].color, key: resolved.value[index].key }],
  )
})

const tooltip = computed<ChartFrameProps['tooltip']>(() => {
  if (active.value === null || !drawn.value) return null
  const x = drawn.value.xs[active.value]
  const ys = activePoints.value.map((dot) => dot.y)
  const y = ys.length ? ys.reduce((sum, at) => sum + at, 0) / ys.length : drawn.value.plot.y + drawn.value.plot.height / 2
  return {
    title: drawn.value.labels[active.value],
    items: readingsAt(props.items[active.value], resolved.value, props.format),
    side: tooltipSide(x, width.value),
    x,
    y: tooltipY(y, height.value),
  }
})

function follow(event: PointerEvent) {
  if (!drawn.value) return
  const box = (event.currentTarget as SVGElement).getBoundingClientRect()
  point(nearestIndex(drawn.value.xs, event.clientX - box.left))
}
</script>

<template>
  <ChartFrame
    ref="frame"
    :label="label"
    :summary="summary"
    :items="items"
    :series="resolved"
    :format="format"
    :format-label="formatLabel"
    :legend-mark="area ? 'square' : 'line'"
    :loading="loading"
    :empty="empty"
    :tooltip="tooltip"
    :ui="ui"
    class="line-chart"
    :data-area="area || undefined"
    @keydown="onKeydown"
    @focus="onFocus"
    @leave="onLeave"
  >
    <svg
      v-if="drawn"
      :width="Math.floor(width)"
      :height="Math.floor(height)"
      class="line-chart-svg"
      aria-hidden="true"
      @pointermove="follow"
      @pointerdown="follow"
      @pointerleave="point(null)"
    >
      <g class="line-chart-axis">
        <template v-for="tick in drawn.ticks" :key="tick.value">
          <line v-if="gridlines" class="line-chart-grid" :x1="drawn.plot.x" :x2="drawn.plot.x + drawn.plot.width" :y1="tick.at" :y2="tick.at" />
          <text class="line-chart-tick" :x="drawn.plot.x - LABEL_GAP" :y="tick.at" text-anchor="end" dominant-baseline="middle">{{ tick.text }}</text>
        </template>
        <line class="line-chart-baseline" :x1="drawn.plot.x" :x2="drawn.plot.x + drawn.plot.width" :y1="drawn.ticks[0].at" :y2="drawn.ticks[0].at" />
        <text
          v-for="label in drawn.xLabels"
          :key="label.value"
          class="line-chart-label"
          :x="label.at"
          :y="drawn.plot.y + drawn.plot.height + 16"
          text-anchor="middle"
        >
          {{ label.text }}
        </text>
      </g>
      <line
        v-if="active !== null"
        class="line-chart-crosshair"
        :x1="drawn.xs[active]"
        :x2="drawn.xs[active]"
        :y1="drawn.plot.y"
        :y2="drawn.plot.y + drawn.plot.height"
      />
      <g v-for="entry in drawn.series" :key="entry.key" :style="{ color: seriesColour(entry.color) }">
        <template v-if="area">
          <linearGradient :id="`${gradientId}-${entry.key}`" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" class="line-chart-area-top" />
            <stop offset="1" class="line-chart-area-bottom" />
          </linearGradient>
          <path class="line-chart-area" :d="entry.area" :fill="`url(#${gradientId}-${entry.key})`" />
        </template>
        <path class="line-chart-line" :d="entry.line" />
        <circle v-for="dot in entry.lone" :key="`${dot.x}`" class="line-chart-dot" :cx="dot.x" :cy="dot.y" r="4" />
      </g>
      <circle
        v-for="dot in activePoints"
        :key="dot.key"
        class="line-chart-dot"
        :style="{ color: seriesColour(dot.color) }"
        :cx="dot.x"
        :cy="dot.y"
        r="4"
      />
    </svg>
  </ChartFrame>
</template>

<style scoped src="./styles/LineChart.css"></style>
