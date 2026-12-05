<script setup lang="ts">
import { computed } from 'vue'
import BaseSlider from '../../base/BaseSlider/BaseSlider.vue'
import { useLabels } from '../../../composables/useLabels'
import type { ChangeOptions } from '../../../types/fields'
import type { StepSliderProps } from './scripts/StepSlider.types'

const props = withDefaults(defineProps<StepSliderProps>(), {
  modelValue: '',
  nameOf: (value: string) => String(value).replace(/^var\(--(.*)\)$/, '$1'),
})
const emit = defineEmits<{ 'update:modelValue': [value: string, options?: ChangeOptions] }>()
const labels = useLabels()

const index = computed(() => Math.max(0, props.steps.indexOf(props.modelValue)))
let sliding = false
function slide(next: number | number[] | undefined) {
  if (typeof next !== 'number') return
  emit('update:modelValue', props.steps[next], sliding ? { record: false } : undefined)
  sliding = true
}
</script>

<template>
  <div data-slot="root" :class="['step-slider', ui?.root]">
    <BaseSlider
      :model-value="index"
      :min="0"
      :max="steps.length - 1"
      :step="1"
      size="xs"
      :class="['step-slider-slider', ui?.slider]"
      :aria-label="label ?? labels.stepSlider"
      @update:model-value="slide"
      @pointerup="sliding = false"
      @keyup="sliding = false"
    />
    <code data-slot="value" :class="['step-slider-value', ui?.value]">{{ modelValue ? nameOf(modelValue) : '—' }}</code>
  </div>
</template>

<style scoped src="./styles/StepSlider.css"></style>
