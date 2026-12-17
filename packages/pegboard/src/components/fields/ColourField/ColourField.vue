<script setup lang="ts">
import ColourSwatch from '../ColourSwatch/ColourSwatch.vue'
import { useLabels } from '../../../composables/useLabels'
import type { ChangeOptions } from '../../../types/fields'
import type { ColourFieldProps } from './scripts/ColourField.types'

withDefaults(defineProps<ColourFieldProps>(), {
  modelValue: '',
  swatches: () => [],
  colourOf: (value: string) => value,
  textOf: (value: string) => value,
  placeholder: 'currentcolor',
})
const emit = defineEmits<{ 'update:modelValue': [value: string, options?: ChangeOptions] }>()
const labels = useLabels()
</script>

<template>
  <ColourSwatch
    :model-value="modelValue"
    :swatches="swatches"
    :colour-of="colourOf"
    :label="label ?? labels.colour"
    @update:model-value="(value, options) => emit('update:modelValue', value, options)"
  >
    <!-- Named by its label, then the colour it shows, so a name spoken matches what's seen. -->
    <button type="button" data-slot="root" :class="['colour-field', ui?.root]">
      <span class="colour-field-unseen">{{ label ?? labels.colour }}:</span>
      <span
        data-slot="swatch"
        :class="['colour-field-swatch', ui?.swatch]"
        :style="{ background: (modelValue && colourOf(modelValue)) || placeholder }"
      />
      <span data-slot="text" :class="['colour-field-text', ui?.text]">{{ modelValue ? textOf(modelValue) : placeholder }}</span>
    </button>
  </ColourSwatch>
</template>

<style scoped src="./styles/ColourField.css"></style>
