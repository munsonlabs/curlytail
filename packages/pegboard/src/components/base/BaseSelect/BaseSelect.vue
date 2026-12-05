<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectPortal,
  SelectRoot,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from 'reka-ui'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import { useFieldSize, useFormField } from '../../../composables/useFormField'
import { usePortalTarget } from '../../../composables/usePortalTarget'
import { labelFor, selectGroups } from '../../../utils/selectItems'
import type { BaseSelectValue } from '../../../types/base'
import type { BaseSelectProps } from './scripts/BaseSelect.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<BaseSelectProps>(), {
  trailingIcon: 'i-lucide-chevron-down',
  color: 'primary',
  variant: 'outline',
  portal: true,
})
const value = defineModel<BaseSelectValue>()
const open = defineModel<boolean>('open')
const field = useFormField()
const fieldSize = useFieldSize(() => props.size)
const portalTarget = usePortalTarget()

const groups = computed(() => selectGroups(props.items))
const pickedLabel = computed(() => labelFor(groups.value, value.value))
const content = computed(() => ({ side: 'bottom' as const, sideOffset: 8, collisionPadding: 8, ...props.content }))
const trigger = useTemplateRef<{ $el: HTMLButtonElement }>('trigger')
const el = computed(() => trigger.value?.$el)
const focus = (options?: FocusOptions) => el.value?.focus(options)
defineExpose({ el, focus })
</script>

<template>
  <SelectRoot v-model="value" v-model:open="open" :disabled="disabled">
    <SelectTrigger
      :id="field?.id"
      ref="trigger"
      :aria-describedby="field?.describedBy.value"
      :aria-invalid="field?.invalid.value || undefined"
      v-bind="$attrs"
      data-slot="base"
      :data-color="color"
      :data-size="fieldSize"
      :data-variant="variant"
      :data-leading="icon ? '' : undefined"
      :class="['base-select', ui?.base]"
    >
      <span v-if="icon" data-slot="leading" :class="['base-select-leading', ui?.leading]">
        <BaseIcon :name="icon" data-slot="leadingIcon" :class="['base-select-icon', ui?.leadingIcon]" />
      </span>
      <SelectValue
        :data-slot="pickedLabel === undefined ? 'placeholder' : 'value'"
        :class="pickedLabel === undefined ? ['base-select-value', 'base-select-placeholder', ui?.placeholder] : ['base-select-value', ui?.value]"
      >
        {{ pickedLabel ?? placeholder ?? '\u00a0' }}
      </SelectValue>
      <span data-slot="trailing" :class="['base-select-trailing', ui?.trailing]">
        <BaseIcon :name="trailingIcon" data-slot="trailingIcon" :class="['base-select-icon', ui?.trailingIcon]" />
      </span>
    </SelectTrigger>
    <SelectPortal :to="portalTarget" :disabled="!portal">
      <SelectContent position="popper" v-bind="content" data-slot="content" :data-size="fieldSize" :class="['base-select-content', ui?.content]">
        <SelectViewport data-slot="viewport" :class="['base-select-viewport', ui?.viewport]">
          <SelectGroup v-for="(group, at) in groups" :key="at" data-slot="group" :class="['base-select-group', ui?.group]">
            <template v-for="(entry, index) in group" :key="index">
              <SelectLabel v-if="entry.type === 'label'" data-slot="label" :class="['base-select-label', ui?.label]">{{ entry.label }}</SelectLabel>
              <SelectSeparator v-else-if="entry.type === 'separator'" data-slot="separator" :class="['base-select-separator', ui?.separator]" />
              <SelectItem v-else :value="entry.value" :disabled="entry.disabled" data-slot="item" :class="['base-select-item', ui?.item]">
                <BaseIcon
                  v-if="entry.icon"
                  :name="entry.icon"
                  data-slot="itemLeadingIcon"
                  :class="['base-select-item-icon', 'base-select-item-leading-icon', ui?.itemLeadingIcon]"
                />
                <span data-slot="itemWrapper" :class="['base-select-item-wrapper', ui?.itemWrapper]">
                  <SelectItemText data-slot="itemLabel" :class="['base-select-item-label', ui?.itemLabel]">{{ entry.label }}</SelectItemText>
                  <span v-if="entry.description" data-slot="itemDescription" :class="['base-select-item-description', ui?.itemDescription]">{{
                    entry.description
                  }}</span>
                </span>
                <span data-slot="itemTrailing" :class="['base-select-item-trailing', ui?.itemTrailing]">
                  <SelectItemIndicator as-child>
                    <BaseIcon name="i-lucide-check" data-slot="itemTrailingIcon" :class="['base-select-item-icon', ui?.itemTrailingIcon]" />
                  </SelectItemIndicator>
                </span>
              </SelectItem>
            </template>
          </SelectGroup>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>

<style src="./styles/BaseSelect.list.css"></style>
