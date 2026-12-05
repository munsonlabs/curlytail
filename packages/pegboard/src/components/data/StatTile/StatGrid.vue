<script setup lang="ts">
import { provideCardVariant, useCardVariant } from '../Card/scripts/cardVariant'
import type { StatGridProps } from './scripts/StatTile.types'

const props = withDefaults(defineProps<StatGridProps>(), { variant: 'separate' })
const surface = useCardVariant(() => undefined)
// Joined, the grid is the surface, and the tiles in it are plain.
if (props.variant === 'joined') provideCardVariant(() => 'plain')
</script>

<template>
  <div
    data-slot="root"
    class="stat-grid"
    :data-variant="variant"
    :data-surface="variant === 'joined' ? surface : undefined"
    :style="min ? { '--stat-grid-min': min } : undefined"
  >
    <slot />
  </div>
</template>

<style scoped src="./styles/StatGrid.css"></style>
