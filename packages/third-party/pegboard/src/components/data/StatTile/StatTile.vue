<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { useCardVariant } from '../Card/scripts/cardVariant'
import { changeTone } from './scripts/changeTone'
import type { StatTileProps } from './scripts/StatTile.types'

const props = withDefaults(defineProps<StatTileProps>(), { chart: 'below', changeStyle: 'badge' })
const slots = defineSlots<{ value?: () => unknown; chart?: () => unknown }>()
const labels = useLabels()
const variant = useCardVariant(() => props.variant)

const CHANGE_ICONS = { up: 'i-lucide-arrow-up', down: 'i-lucide-arrow-down', flat: 'i-lucide-arrow-right' }
const tone = computed(() => props.change && changeTone(props.change))
const sentence = computed(() => {
  if (!props.change) return ''
  const way = { up: labels.value.statTileUp, down: labels.value.statTileDown, flat: labels.value.statTileFlat }[props.change.direction]
  const said = fillLabel(labels.value.statTileChange, { direction: way, change: props.change.value })
  if (tone.value === 'neutral') return said
  return fillLabel(tone.value === 'success' ? labels.value.statTileBetter : labels.value.statTileWorse, { change: said })
})
</script>

<template>
  <div
    data-slot="root"
    :class="['stat-tile', ui?.root]"
    :data-variant="variant"
    :data-chart="slots.chart ? chart : undefined"
    :data-change-style="changeStyle"
  >
    <div data-slot="header" :class="['stat-tile-header', ui?.header]">
      <span data-slot="label" :class="['stat-tile-label', ui?.label]">{{ label }}</span>
      <BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['stat-tile-icon', ui?.icon]" />
    </div>
    <div data-slot="value" :class="['stat-tile-value', ui?.value]">
      <slot name="value">{{ value }}</slot>
    </div>
    <div v-if="change || comparison" class="stat-tile-foot">
      <span v-if="change" data-slot="change" :class="['stat-tile-change', ui?.change]" :data-tone="tone">
        <BaseIcon :name="CHANGE_ICONS[change.direction]" data-slot="changeIcon" :class="['stat-tile-change-icon', ui?.changeIcon]" />
        <span aria-hidden="true">{{ change.value }}</span>
        <span class="stat-tile-sentence">{{ sentence }}</span>
      </span>
      <span v-if="comparison" data-slot="comparison" :class="['stat-tile-comparison', ui?.comparison]">{{ comparison }}</span>
    </div>
    <div v-if="slots.chart" data-slot="chart" :class="['stat-tile-chart', ui?.chart]"><slot name="chart" /></div>
  </div>
</template>

<style scoped src="./styles/StatTile.css"></style>
