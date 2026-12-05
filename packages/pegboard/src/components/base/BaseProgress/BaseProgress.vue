<script setup lang="ts">
import { computed } from 'vue'
import { ProgressIndicator, ProgressRoot } from 'reka-ui'
import { useLabels } from '../../../composables/useLabels'
import type { BaseProgressProps } from './scripts/BaseProgress.types'

const props = withDefaults(defineProps<BaseProgressProps>(), { value: null, max: 100, size: 'md', color: 'primary' })
const labels = useLabels()

const filled = computed(() => (props.value == null ? 0 : Math.min(100, Math.max(0, (props.value / props.max) * 100))))
const nameIt = () => props.label ?? labels.value.progress
</script>

<template>
  <ProgressRoot
    :model-value="value"
    :max="max"
    :get-value-label="nameIt"
    data-slot="root"
    :class="['base-progress', ui?.root]"
    :data-size="size"
    :data-color="color"
  >
    <ProgressIndicator
      data-slot="indicator"
      :class="['base-progress-indicator', ui?.indicator]"
      :style="value == null ? undefined : { translate: `${filled - 100}% 0` }"
    />
  </ProgressRoot>
</template>

<style scoped src="./styles/BaseProgress.css"></style>
