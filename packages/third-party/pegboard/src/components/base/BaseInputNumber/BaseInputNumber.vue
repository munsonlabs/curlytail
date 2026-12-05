<script setup lang="ts">
import { computed, useAttrs, useTemplateRef } from 'vue'
import { NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot } from 'reka-ui'
import BaseButton from '../BaseButton/BaseButton.vue'
import { useFieldSize, useFormField } from '../../../composables/useFormField'
import { useLabels } from '../../../composables/useLabels'
import type { BaseInputNumberProps } from './scripts/BaseInputNumber.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<BaseInputNumberProps>(), {
  orientation: 'horizontal',
  increment: true,
  decrement: true,
  color: 'primary',
  variant: 'outline',
})
const value = defineModel<number | null>()
const attrs = useAttrs()
const field = useFormField()
const fieldSize = useFieldSize(() => props.size)
const labels = useLabels()
const inputAttrs = computed(() => {
  const { class: _class, style: _style, 'data-slot': _slot, ...rest } = attrs
  return rest
})
const input = useTemplateRef<{ $el: HTMLInputElement }>('input')
const el = computed(() => input.value?.$el)
const focus = (options?: FocusOptions) => el.value?.focus(options)
defineExpose({ el, focus })
const across = computed(() => props.orientation === 'horizontal')
</script>

<template>
  <NumberFieldRoot
    v-model="value"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :data-slot="attrs['data-slot'] ?? 'root'"
    :class="['base-input-number', ui?.root, attrs.class]"
    :style="attrs.style as string"
    :data-color="color"
    :data-variant="variant"
    :data-size="fieldSize"
    :data-orientation="orientation"
    :data-increment="increment || undefined"
    :data-decrement="decrement || undefined"
  >
    <NumberFieldInput
      :id="field?.id"
      ref="input"
      :aria-roledescription="labels.inputNumber"
      :placeholder="placeholder"
      :aria-describedby="field?.describedBy.value"
      :aria-invalid="field?.invalid.value || undefined"
      v-bind="inputAttrs"
      data-slot="base"
      :class="['base-input-number-field', ui?.base]"
    />
    <div v-if="increment" data-slot="increment" :class="['base-input-number-increment', ui?.increment]">
      <NumberFieldIncrement as-child :disabled="disabled">
        <BaseButton
          :icon="across ? 'i-lucide-plus' : 'i-lucide-chevron-up'"
          :color="color"
          :size="fieldSize"
          variant="link"
          :aria-label="labels.inputNumberIncrement"
        />
      </NumberFieldIncrement>
    </div>
    <div v-if="decrement" data-slot="decrement" :class="['base-input-number-decrement', ui?.decrement]">
      <NumberFieldDecrement as-child :disabled="disabled">
        <BaseButton
          :icon="across ? 'i-lucide-minus' : 'i-lucide-chevron-down'"
          :color="color"
          :size="fieldSize"
          variant="link"
          :aria-label="labels.inputNumberDecrement"
        />
      </NumberFieldDecrement>
    </div>
  </NumberFieldRoot>
</template>

<style scoped src="./styles/BaseInputNumber.css"></style>
