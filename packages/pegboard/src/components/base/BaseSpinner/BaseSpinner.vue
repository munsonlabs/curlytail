<script setup lang="ts">
import { VisuallyHidden } from 'reka-ui'
import { useLabels } from '../../../composables/useLabels'
import type { BaseSpinnerProps } from './scripts/BaseSpinner.types'

withDefaults(defineProps<BaseSpinnerProps>(), { size: 'md', color: 'neutral' })
const labels = useLabels()
</script>

<template>
  <span role="status" data-slot="root" :class="['base-spinner', ui?.root]" :data-size="size" :data-color="color">
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" data-slot="ring" :class="['base-spinner-ring', ui?.ring]">
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="3" data-slot="track" :class="['base-spinner-track', ui?.track]" />
      <path d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" data-slot="arc" :class="ui?.arc" />
    </svg>
    <VisuallyHidden data-slot="label" :class="ui?.label">{{ label ?? labels.loading }}</VisuallyHidden>
  </span>
</template>

<style scoped src="./styles/BaseSpinner.css"></style>
