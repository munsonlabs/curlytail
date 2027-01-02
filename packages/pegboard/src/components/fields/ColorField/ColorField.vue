<script setup lang="ts">
import ColorSwatch from '../ColorSwatch/ColorSwatch.vue'
import { useLabels } from '../../../composables/useLabels'
import type { ChangeOptions } from '../../../types/fields'
import type { ColorFieldProps } from './scripts/ColorField.types'

withDefaults(defineProps<ColorFieldProps>(), {
  modelValue: '',
  swatches: () => [],
  colorOf: (value: string) => value,
  textOf: (value: string) => value,
  placeholder: 'currentcolor',
})
const emit = defineEmits<{ 'update:modelValue': [value: string, options?: ChangeOptions] }>()
const labels = useLabels()
</script>

<template>
  <ColorSwatch
    :model-value="modelValue"
    :swatches="swatches"
    :color-of="colorOf"
    :label="label ?? labels.color"
    @update:model-value="(value, options) => emit('update:modelValue', value, options)"
  >
    <!-- Named by its label, then the color it shows, so a name spoken matches what's seen. -->
    <button type="button" data-slot="root" :class="['color-field', ui?.root]">
      <span class="color-field-unseen">{{ label ?? labels.color }}:</span>
      <span
        data-slot="swatch"
        :class="['color-field-swatch', ui?.swatch]"
        :style="{ background: (modelValue && colorOf(modelValue)) || placeholder }"
      />
      <span data-slot="text" :class="['color-field-text', ui?.text]">{{ modelValue ? textOf(modelValue) : placeholder }}</span>
    </button>
  </ColorSwatch>
</template>

<style scoped src="./styles/ColorField.css"></style>
