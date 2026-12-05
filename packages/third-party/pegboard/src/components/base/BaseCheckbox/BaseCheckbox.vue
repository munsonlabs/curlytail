<script setup lang="ts">
import { computed, useAttrs, useId, useTemplateRef } from 'vue'
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import { useFormField } from '../../../composables/useFormField'
import type { BaseCheckboxProps } from './scripts/BaseCheckbox.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<BaseCheckboxProps>(), { color: 'primary', size: 'md' })
const ticked = defineModel<boolean | 'indeterminate'>({ default: false })
const slots = defineSlots<{ label?: () => unknown; description?: () => unknown }>()
const attrs = useAttrs()
const field = useFormField()

const ownId = useId()
const id = computed(() => (attrs.id as string | undefined) ?? field?.id ?? ownId)
const descriptionId = `${ownId}-description`
const described = computed(() => !!(props.description || slots.description))
const describedBy = computed(() => [field?.describedBy.value, described.value && descriptionId].filter(Boolean).join(' ') || undefined)
const boxAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const control = useTemplateRef<{ $el: HTMLButtonElement }>('control')
const el = computed(() => control.value?.$el)
const focus = (options?: FocusOptions) => el.value?.focus(options)
defineExpose({ el, focus })
</script>

<template>
  <div
    data-slot="root"
    :class="['base-checkbox', ui?.root, attrs.class]"
    :style="attrs.style as string"
    :data-color="color"
    :data-size="size"
    :data-disabled="disabled || undefined"
  >
    <CheckboxRoot
      :id="id"
      ref="control"
      v-model="ticked"
      :disabled="disabled"
      :required="required"
      :name="name"
      :value="value"
      :aria-describedby="describedBy"
      :aria-invalid="field?.invalid.value || undefined"
      v-bind="boxAttrs"
      data-slot="base"
      :class="['base-checkbox-box', ui?.base]"
    >
      <CheckboxIndicator data-slot="indicator" :class="['base-checkbox-indicator', ui?.indicator]">
        <BaseIcon
          :name="ticked === 'indeterminate' ? 'i-lucide-minus' : 'i-lucide-check'"
          data-slot="icon"
          :class="['base-checkbox-icon', ui?.icon]"
        />
      </CheckboxIndicator>
    </CheckboxRoot>
    <div v-if="label || slots.label || described" data-slot="wrapper" :class="['base-checkbox-text', ui?.wrapper]">
      <label v-if="label || slots.label" :for="id" data-slot="label" :class="['base-checkbox-label', ui?.label]">
        <slot name="label">{{ label }}</slot>
      </label>
      <p v-if="described" :id="descriptionId" data-slot="description" :class="['base-checkbox-description', ui?.description]">
        <slot name="description">{{ description }}</slot>
      </p>
    </div>
  </div>
</template>

<style scoped src="./styles/BaseCheckbox.css"></style>
