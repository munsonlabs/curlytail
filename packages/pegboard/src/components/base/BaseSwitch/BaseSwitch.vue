<script setup lang="ts">
import { computed, useAttrs, useId, useTemplateRef } from 'vue'
import { SwitchRoot, SwitchThumb } from 'reka-ui'
import { useFormField } from '../../../composables/useFormField'
import type { BaseSwitchProps } from './scripts/BaseSwitch.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<BaseSwitchProps>(), { color: 'primary', size: 'md' })
const on = defineModel<boolean>({ default: false })
const slots = defineSlots<{ label?: () => unknown; description?: () => unknown }>()
const attrs = useAttrs()
const field = useFormField()

const ownId = useId()
const id = computed(() => (attrs.id as string | undefined) ?? field?.id ?? ownId)
const descriptionId = `${ownId}-description`
const described = computed(() => !!(props.description || slots.description))
const describedBy = computed(() => [field?.describedBy.value, described.value && descriptionId].filter(Boolean).join(' ') || undefined)
const switchAttrs = computed(() => {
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
    :class="['base-switch', ui?.root, attrs.class]"
    :style="attrs.style as string"
    :data-color="color"
    :data-size="size"
    :data-disabled="disabled || undefined"
  >
    <SwitchRoot
      :id="id"
      ref="control"
      v-model="on"
      :disabled="disabled"
      :required="required"
      :name="name"
      :value="value"
      :aria-describedby="describedBy"
      :aria-invalid="field?.invalid.value || undefined"
      v-bind="switchAttrs"
      data-slot="base"
      :class="['base-switch-track', ui?.base]"
    >
      <SwitchThumb data-slot="thumb" :class="['base-switch-thumb', ui?.thumb]" />
    </SwitchRoot>
    <div v-if="label || slots.label || described" data-slot="wrapper" :class="['base-switch-text', ui?.wrapper]">
      <label v-if="label || slots.label" :for="id" data-slot="label" :class="['base-switch-label', ui?.label]">
        <slot name="label">{{ label }}</slot>
      </label>
      <p v-if="described" :id="descriptionId" data-slot="description" :class="['base-switch-description', ui?.description]">
        <slot name="description">{{ description }}</slot>
      </p>
    </div>
  </div>
</template>

<style scoped src="./styles/BaseSwitch.css"></style>
