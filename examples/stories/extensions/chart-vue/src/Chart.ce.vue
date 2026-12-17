<script lang="ts">
export const spec = {
  type: 'Chart',
  label: 'Chart',
  icon: 'i-lucide-chart-column',
  group: 'Charts',
  container: false,
  props: {
    values: { type: 'string', default: '4, 8, 15, 16, 23, 42', accepts: ['string', 'list'] },
    labels: { type: 'string', default: '', accepts: ['string', 'list'] },
    kind: { type: 'enum', options: ['bar', 'line'], default: 'bar', accepts: ['string'] },
    height: { type: 'number', default: 120, accepts: ['number'] },
  },
} as const
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { barsOf, labelsOf, valuesOf } from './chart'

const props = withDefaults(defineProps<{ values?: string | number[]; labels?: string | string[]; kind?: string; height?: number | string }>(), {
  values: spec.props.values.default,
  labels: '',
  kind: 'bar',
  height: 120,
})

// Drawn in a box this wide, stretched to whatever it's given: only its height is the editor's.
const WIDTH = 300
const height = computed(() => Math.max(40, Number(props.height) || 120))
const values = computed(() => valuesOf(props.values))
const labels = computed(() => labelsOf(props.labels))
const bars = computed(() => barsOf(values.value, { width: WIDTH, height: height.value }))
const line = computed(() => bars.value.map((bar) => `${bar.x + bar.w / 2},${bar.y}`).join(' '))
const labelled = computed(() => labels.value.some(Boolean))
</script>

<template>
  <figure v-if="values.length" class="chart">
    <svg
      :viewBox="`0 0 ${WIDTH} ${height}`"
      preserveAspectRatio="none"
      class="chart-plot"
      :style="{ height: `${height}px` }"
      role="img"
      :aria-label="values.join(', ')"
    >
      <polyline v-if="kind === 'line'" :points="line" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" />
      <template v-else>
        <rect v-for="(bar, i) in bars" :key="i" class="chart-bar" :x="bar.x" :y="bar.y" :width="bar.w" :height="bar.h" rx="2" />
      </template>
    </svg>
    <figcaption v-if="labelled" class="chart-labels" :style="{ gridTemplateColumns: `repeat(${values.length}, 1fr)` }">
      <span v-for="(_, i) in values" :key="i">{{ labels[i] ?? '' }}</span>
    </figcaption>
  </figure>
</template>

<!-- In the element's shadow, as a .ce.vue's styles are: only the page's CSS variables reach in, so its colours are the library's. -->
<style>
:host {
  display: block;
}

.chart {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin: 0;
}

.chart-plot {
  width: 100%;
  overflow: visible;
  color: var(--w-accent, currentColor);
}

.chart-bar {
  fill: currentColor;
  transition: opacity 0.15s;
}

.chart-bar:hover {
  opacity: 0.7;
}

.chart-labels {
  display: grid;
  font-size: var(--w-caption-size, 0.75em);
  text-align: center;
  color: var(--w-muted, inherit);
}
</style>
