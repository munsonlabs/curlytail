<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import ColourField from '../ColourField/ColourField.vue'
import EditorSegmented from '../EditorSegmented/EditorSegmented.vue'
import NumberField from '../NumberField/NumberField.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { ChangeOptions } from '../../../types/fields'
import type { ShadowLayer } from './scripts/ShadowEditor.types'

const props = withDefaults(
  defineProps<{
    modelValue: ShadowLayer
    number: number
    units: string[]
    swatches?: string[]
    colourOf?: (value: string) => string
  }>(),
  {
    swatches: () => [],
    colourOf: (value: string) => value,
  },
)
const emit = defineEmits<{
  'update:modelValue': [layer: ShadowLayer, options?: ChangeOptions]
  remove: []
}>()
const labels = useLabels()

const set = (part: Partial<ShadowLayer>, options?: ChangeOptions) => emit('update:modelValue', { ...props.modelValue, ...part }, options)
const lengths = computed<{ key: 'x' | 'y' | 'blur' | 'spread'; label: string; name: string; min?: number }[]>(() => [
  { key: 'x', label: 'X', name: labels.value.shadowXName },
  { key: 'y', label: 'Y', name: labels.value.shadowYName },
  { key: 'blur', label: labels.value.shadowBlur, name: labels.value.shadowBlurName, min: 0 },
  { key: 'spread', label: labels.value.shadowSpread, name: labels.value.shadowSpreadName },
])
</script>

<template>
  <div class="shadow-layer">
    <div class="shadow-layer-head">
      <ColourField
        :model-value="modelValue.colour"
        :swatches="swatches"
        :colour-of="colourOf"
        :label="fillLabel(labels.shadowColour, { number: String(number) })"
        @update:model-value="(colour, options) => set({ colour }, options)"
      />
      <EditorSegmented
        :model-value="modelValue.inset ? 'inside' : 'outside'"
        :items="[
          { value: 'outside', label: labels.shadowDrop },
          { value: 'inside', label: labels.shadowInner },
        ]"
        :label="fillLabel(labels.shadowFalls, { number: String(number) })"
        @update:model-value="set({ inset: $event === 'inside' })"
      />
      <BaseButton
        icon="i-lucide-minus"
        size="xs"
        color="neutral"
        variant="ghost"
        :aria-label="fillLabel(labels.shadowRemove, { number: String(number) })"
        @click="emit('remove')"
      />
    </div>
    <div class="shadow-layer-lengths">
      <NumberField
        v-for="length in lengths"
        :key="length.key"
        :model-value="modelValue[length.key]"
        :label="length.label"
        :name="fillLabel(length.name, { number: String(number) })"
        :units="units"
        :min="length.min"
        @update:model-value="(value, options) => set({ [length.key]: String(value) }, options)"
      />
    </div>
  </div>
</template>

<style scoped src="./styles/ShadowLayer.css"></style>
