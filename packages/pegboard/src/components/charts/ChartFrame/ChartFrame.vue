<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { VisuallyHidden } from 'reka-ui'
import BaseSkeleton from '../../base/BaseSkeleton/BaseSkeleton.vue'
import ChartLegend from '../ChartLegend/ChartLegend.vue'
import ChartTable from '../ChartTable/ChartTable.vue'
import ChartTooltip from '../ChartTooltip/ChartTooltip.vue'
import { useLabels } from '../../../composables/useLabels'
import type { ChartFrameProps } from './scripts/ChartFrame.types'

const props = defineProps<ChartFrameProps>()
const emit = defineEmits<{ keydown: [event: KeyboardEvent]; focus: []; leave: [] }>()
defineSlots<{ default?: () => unknown }>()

const labels = useLabels()
const plot = useTemplateRef('plot')
defineExpose({ plot })
const drawn = computed(() => !props.loading && props.items.length > 0)
const announcement = computed(
  () =>
    props.tooltip && `${props.tooltip.title}: ${props.tooltip.items.map((item) => [item.label, item.value].filter(Boolean).join(' ')).join(', ')}`,
)
</script>

<template>
  <div data-slot="root" :class="['chart-frame', ui?.root]" :aria-busy="loading || undefined">
    <div
      ref="plot"
      data-slot="plot"
      :class="['chart-frame-plot', ui?.plot]"
      :role="drawn ? 'img' : undefined"
      :aria-label="drawn ? summary : undefined"
      :tabindex="drawn ? 0 : undefined"
      @keydown="emit('keydown', $event)"
      @focus="emit('focus')"
      @blur="emit('leave')"
    >
      <template v-if="loading">
        <BaseSkeleton class="chart-frame-skeleton" />
        <VisuallyHidden>{{ labels.loading }}</VisuallyHidden>
      </template>
      <p v-else-if="!drawn" data-slot="empty" :class="['chart-frame-empty', ui?.empty]">{{ empty ?? labels.chartEmpty }}</p>
      <slot v-else />
      <ChartTooltip v-if="drawn && tooltip" v-bind="tooltip" />
    </div>
    <ChartLegend v-if="drawn && series.length > 1" :items="series" :mark="legendMark" :class="['chart-frame-legend', ui?.legend]" />
    <ChartTable v-if="drawn" :caption="label" :items="items" :series="series" :format="format" :format-label="formatLabel" />
    <VisuallyHidden aria-live="polite">{{ announcement }}</VisuallyHidden>
  </div>
</template>

<style scoped src="./styles/ChartFrame.css"></style>
