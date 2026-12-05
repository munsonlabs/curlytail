<script setup lang="ts">
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { AlignGridProps, AlignPlace, Alignment } from './scripts/AlignGrid.types'

defineProps<AlignGridProps>()
const value = defineModel<Alignment>({ default: () => ({ x: 'start', y: 'start' }) })
const labels = useLabels()

const PLACES: AlignPlace[] = ['start', 'center', 'end']
const isOn = (x: AlignPlace, y: AlignPlace) =>
  (value.value.x === x || value.value.x === 'stretch') && (value.value.y === y || value.value.y === 'stretch')
</script>

<template>
  <div data-slot="root" :class="['align-grid', ui?.root]" role="radiogroup" :aria-label="label ?? labels.alignGrid">
    <template v-for="y in PLACES" :key="y">
      <button
        v-for="x in PLACES"
        :key="x"
        type="button"
        role="radio"
        data-slot="cell"
        :class="['align-grid-cell', ui?.cell]"
        :aria-checked="isOn(x, y)"
        :aria-label="fillLabel(labels.alignGridCell, { x, y })"
        @click="value = { x, y }"
      >
        <span data-slot="dot" :class="['align-grid-dot', ui?.dot]" />
      </button>
    </template>
  </div>
</template>

<style scoped src="./styles/AlignGrid.css"></style>
