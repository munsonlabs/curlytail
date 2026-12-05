<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { scrub } from '../../../features/drag/scripts/scrub'
import { clampNumber, formatNumber, readNumber, readTyped } from '../../../utils/typedNumber'
import type { ChangeOptions, NumberValue } from '../../../types/fields'
import type { NumberFieldProps } from './scripts/NumberField.types'

const props = withDefaults(defineProps<NumberFieldProps>(), {
  modelValue: '',
  units: () => [],
  step: 1,
  placeholder: '',
})
const emit = defineEmits<{ 'update:modelValue': [value: NumberValue, options?: ChangeOptions] }>()
const change = (value: NumberValue, options?: ChangeOptions) => emit('update:modelValue', value, options)

const current = computed(() => readNumber(props.modelValue, props.units))
// Empty, it steps and drags from what it shows in its place: a token's value before it's changed.
const startingFrom = computed(() => current.value ?? readNumber(props.placeholder, props.units))
const unit = computed(() => startingFrom.value?.unit ?? props.units[0] ?? '')
const shown = computed(() => (current.value ? `${current.value.number}${current.value.unit}` : String(props.modelValue ?? '')))
const text = ref('')
watch(shown, (value) => (text.value = value), { immediate: true })

const typed = computed(() => readTyped(text.value, { units: props.units, unit: unit.value }))
const unreadable = computed(() => !props.allowText && text.value.trim() !== '' && text.value !== shown.value && !typed.value)

const stepsFor = (event: KeyboardEvent | PointerEvent) => (event.shiftKey ? 10 : event.altKey ? 0.1 : 1)

function set(number: number, options?: ChangeOptions) {
  const next = formatNumber({ number: clampNumber(number, props), unit: unit.value })
  text.value = String(next)
  change(next, options)
}

function commit() {
  if (text.value === shown.value) return
  if (text.value.trim() === '') return change('')
  if (!typed.value && props.allowText) return change(text.value.trim())
  if (!typed.value) return void (text.value = shown.value)
  const next = formatNumber({ number: clampNumber(typed.value.number, props), unit: typed.value.unit })
  text.value = String(next)
  change(next)
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Enter') return commit()
  if (event.key === 'Escape') return void (text.value = shown.value)
  const direction = ({ ArrowUp: 1, ArrowDown: -1 } as Record<string, number>)[event.key]
  if (!direction || props.disabled) return
  event.preventDefault()
  set((startingFrom.value?.number ?? 0) + direction * props.step * stepsFor(event))
}

function startScrub(event: PointerEvent) {
  if (props.disabled) return
  let number = startingFrom.value?.number ?? 0
  let stepsSoFar = 0
  scrub(event, (steps, { record, event: move }) => {
    number = clampNumber(number + (steps - stepsSoFar) * props.step * stepsFor(move), props)
    stepsSoFar = steps
    set(number, record ? undefined : { record: false })
  })
}
</script>

<template>
  <label data-slot="root" :class="['number-field', ui?.root]" :data-unreadable="unreadable || undefined" :data-disabled="disabled || undefined">
    <span data-slot="label" :class="['number-field-label', ui?.label]" aria-hidden="true" @pointerdown="startScrub">{{ label }}</span>
    <input
      v-model="text"
      data-slot="input"
      :class="['number-field-input', ui?.input]"
      type="text"
      inputmode="decimal"
      role="spinbutton"
      autocomplete="off"
      spellcheck="false"
      :aria-label="name ?? label"
      :aria-valuenow="current?.number"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuetext="shown || undefined"
      :aria-invalid="unreadable || undefined"
      :placeholder="placeholder"
      :disabled="disabled"
      @keydown="onKey"
      @blur="commit"
    />
  </label>
</template>

<style scoped src="./styles/NumberField.css"></style>
