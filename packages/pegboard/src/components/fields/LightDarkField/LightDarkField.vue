<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import ColourField from '../ColourField/ColourField.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { lightDarkParts, setLightDarkHalf, toggleLightDark } from '../../../utils/lightDark'
import type { ChangeOptions } from '../../../types/fields'
import type { LightDarkFieldProps } from './scripts/LightDarkField.types'

const props = withDefaults(defineProps<LightDarkFieldProps>(), {
  modelValue: undefined,
  swatches: () => [],
  colourOf: (value: string) => value,
  textOf: (value: string) => value,
  placeholder: 'None',
  start: 'currentcolor',
})
const emit = defineEmits<{ 'update:modelValue': [value: string | undefined, options?: ChangeOptions] }>()
const labels = useLabels()

const halves = computed(() => lightDarkParts(props.modelValue))
const named = computed(() => ({ label: props.label }))
const halfLabel = (at: number) => fillLabel(at ? labels.value.lightDarkDark : labels.value.lightDarkLight, named.value)
const set = (value: string | undefined, options?: ChangeOptions) => emit('update:modelValue', value, options)
const setHalf = (at: number, value: string, options?: ChangeOptions) => set(setLightDarkHalf(props.modelValue, at as 0 | 1, value), options)
</script>

<template>
  <div data-slot="root" :class="['light-dark-field', ui?.root]">
    <div data-slot="values" :class="['light-dark-field-values', ui?.values]">
      <ColourField
        v-if="!halves"
        :model-value="modelValue ?? ''"
        :swatches="swatches"
        :colour-of="colourOf"
        :text-of="textOf"
        :label="label"
        :placeholder="placeholder"
        @update:model-value="set"
      />
      <template v-else>
        <div v-for="(half, at) in halves" :key="at" data-slot="half" :class="['light-dark-field-half', ui?.half]">
          <BaseIcon :name="at ? 'i-lucide-moon' : 'i-lucide-sun'" data-slot="mode" :class="['light-dark-field-mode', ui?.mode]" />
          <ColourField
            :model-value="half"
            :swatches="swatches"
            :colour-of="colourOf"
            :text-of="textOf"
            :label="halfLabel(at)"
            @update:model-value="(value, options) => setHalf(at, value, options)"
          />
        </div>
      </template>
    </div>
    <BaseTooltip :text="halves ? labels.lightDarkJoin : labels.lightDarkSplit">
      <BaseButton
        icon="i-lucide-sun-moon"
        size="xs"
        color="neutral"
        :variant="halves ? 'soft' : 'ghost'"
        :aria-pressed="!!halves"
        :aria-label="fillLabel(labels.lightDarkSplitLabel, named)"
        @click="set(toggleLightDark(modelValue || start))"
      />
    </BaseTooltip>
    <BaseButton
      v-if="modelValue"
      icon="i-lucide-x"
      size="xs"
      color="neutral"
      variant="ghost"
      :aria-label="fillLabel(labels.lightDarkClear, named)"
      @click="set(undefined)"
    />
  </div>
</template>

<style scoped src="./styles/LightDarkField.css"></style>
