<script setup lang="ts">
import { computed, useId, useTemplateRef } from 'vue'
import ChartFrame from '../ChartFrame/ChartFrame.vue'
import { useBoxSize } from '../../../composables/useBoxSize'
import { useChartCursor } from '../../../composables/useChartCursor'
import { useLabels } from '../../../composables/useLabels'
import { chartSummary, formatChartValue, readingsAt, resolveSeries, seriesColour, valueOf } from '../../../utils/chartData'
import { barLayout, LABEL_GAP } from './scripts/barLayout'
import type { BarChartProps } from './scripts/BarChart.types'
import type { ChartFrameProps } from '../ChartFrame/scripts/ChartFrame.types'

const props = withDefaults(defineProps<BarChartProps>(), {
  items: () => [],
  orientation: 'vertical',
  layout: 'grouped',
  format: formatChartValue,
  formatLabel: formatChartValue,
  gridlines: true,
  tone: 'solid',
  highlight: 'max',
})

const labels = useLabels()
const resolved = computed(() => resolveSeries(props.series))
const vertical = computed(() => props.orientation === 'vertical')
const { active, point, onKeydown, onFocus, onLeave } = useChartCursor(computed(() => props.items.length))

const summary = computed(
  () =>
    props.summary ??
    chartSummary(labels.value.chartBarSummary, labels.value.chartSeriesSummary, props.label, props.items, resolved.value, props.format),
)

const highlighted = computed(() => {
  if (props.highlight !== 'max') return props.highlight
  const totals = props.items.map((item) => resolved.value.reduce((sum, entry) => sum + Math.abs(valueOf(item, entry.key) ?? 0), 0))
  return totals.indexOf(Math.max(...totals))
})
// Soft, a bar is a tint with a solid strip on its data end, which meets the surface beyond it at the 3:1 a graphic
// needs (the tint alone wouldn't); the highlighted category, and the one pointed at, are solid.
const solid = (index: number) => props.tone === 'solid' || index === highlighted.value || index === active.value
const clipId = useId()

const frame = useTemplateRef('frame')
const { width, height } = useBoxSize(() => frame.value?.plot)
const drawn = computed(() => {
  if (!width.value || !height.value || !props.items.length) return null
  return barLayout({
    width: Math.floor(width.value),
    height: Math.floor(height.value),
    items: props.items,
    series: resolved.value,
    orientation: props.orientation,
    layout: props.layout,
    format: props.format,
    formatLabel: props.formatLabel,
  })
})

const tooltip = computed<ChartFrameProps['tooltip']>(() => {
  if (active.value === null || !drawn.value) return null
  const { bands, groupSize } = drawn.value
  const band = bands[active.value]
  const readings = readingsAt(props.items[active.value], resolved.value, props.format)
  const turn = width.value * 0.62
  if (vertical.value) {
    const after = band.labelAt + groupSize / 2
    const side = after > turn ? 'start' : 'end'
    return {
      title: band.label,
      items: readings,
      side,
      x: side === 'end' ? after : band.labelAt - groupSize / 2,
      y: clamp(band.reach, 28, height.value - 28),
    }
  }
  return { title: band.label, items: readings, side: band.reach > turn ? 'start' : 'end', x: band.reach, y: band.labelAt }
})

const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), Math.max(low, high))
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
    legend-mark="square"
    :loading="loading"
    :empty="empty"
    :tooltip="tooltip"
    :ui="ui"
    class="bar-chart"
    :data-orientation="orientation"
    :data-layout="layout"
    :data-tone="tone"
    @keydown="onKeydown"
    @focus="onFocus"
    @leave="onLeave"
  >
    <svg v-if="drawn" :width="Math.floor(width)" :height="Math.floor(height)" class="bar-chart-svg" aria-hidden="true" @pointerleave="point(null)">
      <g class="bar-chart-axis">
        <template v-for="tick in drawn.ticks" :key="tick.value">
          <line
            v-if="gridlines && tick.value !== 0"
            class="bar-chart-grid"
            v-bind="
              vertical
                ? { x1: drawn.plot.x, x2: drawn.plot.x + drawn.plot.width, y1: tick.at, y2: tick.at }
                : { x1: tick.at, x2: tick.at, y1: drawn.plot.y, y2: drawn.plot.y + drawn.plot.height }
            "
          />
          <text
            class="bar-chart-tick"
            v-bind="
              vertical
                ? { x: drawn.plot.x - LABEL_GAP, y: tick.at, 'text-anchor': 'end', 'dominant-baseline': 'middle' }
                : { x: tick.at, y: drawn.plot.y + drawn.plot.height + 16, 'text-anchor': 'middle' }
            "
          >
            {{ tick.text }}
          </text>
        </template>
      </g>
      <rect
        v-if="active !== null"
        class="bar-chart-highlight"
        :x="drawn.bands[active].x"
        :y="drawn.bands[active].y"
        :width="drawn.bands[active].width"
        :height="drawn.bands[active].height"
      />
      <g
        v-for="bar in drawn.bars"
        :key="bar.id"
        :style="{ color: seriesColour(bar.color) }"
        :data-tone="solid(bar.index) ? 'solid' : 'soft'"
        class="bar-chart-bar"
      >
        <path class="bar-chart-fill" :d="bar.path" />
        <template v-if="!solid(bar.index)">
          <clipPath :id="`${clipId}-${bar.id}`"><path :d="bar.path" /></clipPath>
          <rect class="bar-chart-cap" v-bind="bar.cap" :clip-path="`url(#${clipId}-${bar.id})`" />
        </template>
      </g>
      <line
        class="bar-chart-baseline"
        v-bind="
          vertical
            ? { x1: drawn.plot.x, x2: drawn.plot.x + drawn.plot.width, y1: drawn.baseline, y2: drawn.baseline }
            : { x1: drawn.baseline, x2: drawn.baseline, y1: drawn.plot.y, y2: drawn.plot.y + drawn.plot.height }
        "
      />
      <template v-for="band in drawn.bands" :key="band.index">
        <text
          v-if="band.showsLabel"
          class="bar-chart-label"
          v-bind="
            vertical
              ? { x: band.labelAt, y: drawn.plot.y + drawn.plot.height + 16, 'text-anchor': 'middle' }
              : { x: drawn.plot.x - LABEL_GAP, y: band.labelAt, 'text-anchor': 'end', 'dominant-baseline': 'middle' }
          "
        >
          {{ band.label }}
        </text>
        <rect class="bar-chart-hit" :x="band.x" :y="band.y" :width="band.width" :height="band.height" @pointerenter="point(band.index)" />
      </template>
    </svg>
  </ChartFrame>
</template>

<style scoped src="./styles/BarChart.css"></style>
