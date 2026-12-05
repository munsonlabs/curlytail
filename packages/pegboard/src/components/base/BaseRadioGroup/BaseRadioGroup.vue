<script setup lang="ts">
import { computed, useId, useTemplateRef } from 'vue'
import { Label, RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import type { BaseSelectValue } from '../../../types/base'
import type { BaseRadioGroupProps, BaseRadioItem } from './scripts/BaseRadioGroup.types'

const props = withDefaults(defineProps<BaseRadioGroupProps>(), {
  items: () => [],
  orientation: 'vertical',
  variant: 'list',
  indicator: 'start',
  color: 'primary',
  size: 'md',
})
const value = defineModel<BaseSelectValue>()
const slots = defineSlots<{ label?: (props: { item: BaseRadioItem }) => unknown; description?: (props: { item: BaseRadioItem }) => unknown }>()

const groupId = useId()
const choices = computed(() =>
  props.items.map((item, index) => ({
    ...(typeof item === 'object' ? item : { value: item, label: String(item) }),
    id: `${groupId}-${index}`,
  })),
)
const isCard = computed(() => props.variant === 'card')

const root = useTemplateRef<{ $el: HTMLElement }>('root')
const el = computed(() => root.value?.$el)
// As Tab does: the picked choice, or the first that can be.
function focus(options?: FocusOptions) {
  const radios = el.value?.querySelectorAll<HTMLElement>('[role="radio"]:not([data-disabled])')
  const picked = [...(radios ?? [])].find((radio) => radio.dataset.state === 'checked')
  ;(picked ?? radios?.[0])?.focus(options)
}
defineExpose({ el, focus })
</script>

<template>
  <RadioGroupRoot
    ref="root"
    v-model="value"
    :orientation="orientation"
    :disabled="disabled"
    :required="required"
    :name="name"
    data-slot="root"
    :class="['base-radio-group', ui?.root]"
    :data-variant="variant"
    :data-indicator="indicator"
    :data-color="color"
    :data-size="size"
  >
    <fieldset data-slot="fieldset" :class="['base-radio-group-fieldset', ui?.fieldset]">
      <legend v-if="legend" data-slot="legend" :class="['base-radio-group-legend', ui?.legend]" :data-required="required || undefined">
        {{ legend }}
      </legend>
      <component
        :is="isCard ? Label : 'div'"
        v-for="choice in choices"
        :key="choice.value"
        data-slot="item"
        :class="['base-radio-group-item', ui?.item]"
        :data-disabled="choice.disabled || disabled || undefined"
      >
        <div data-slot="container" :class="['base-radio-group-container', ui?.container]">
          <RadioGroupItem
            :id="choice.id"
            :value="choice.value"
            :disabled="choice.disabled || disabled"
            data-slot="base"
            :class="['base-radio-group-base', ui?.base]"
          >
            <RadioGroupIndicator data-slot="indicator" :class="['base-radio-group-indicator', ui?.indicator]" />
          </RadioGroupItem>
        </div>
        <div
          v-if="choice.icon || choice.label || slots.label || choice.description || slots.description"
          data-slot="wrapper"
          :class="['base-radio-group-wrapper', ui?.wrapper]"
        >
          <BaseIcon v-if="choice.icon" :name="choice.icon" data-slot="icon" :class="['base-radio-group-icon', ui?.icon]" />
          <component
            :is="isCard ? 'p' : Label"
            v-if="choice.label || slots.label"
            :for="isCard ? undefined : choice.id"
            data-slot="label"
            :class="['base-radio-group-label', ui?.label]"
          >
            <slot name="label" :item="choice">{{ choice.label }}</slot>
          </component>
          <p v-if="choice.description || slots.description" data-slot="description" :class="['base-radio-group-description', ui?.description]">
            <slot name="description" :item="choice">{{ choice.description }}</slot>
          </p>
        </div>
      </component>
    </fieldset>
  </RadioGroupRoot>
</template>

<style scoped src="./styles/BaseRadioGroup.css"></style>
