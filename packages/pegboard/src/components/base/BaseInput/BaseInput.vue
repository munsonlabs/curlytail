<script setup lang="ts">
import { computed, onMounted, useAttrs, useTemplateRef } from 'vue'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import { useFieldSize, useFormField } from '../../../composables/useFormField'
import type { BaseInputProps } from './scripts/BaseInput.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<BaseInputProps>(), { type: 'text', color: 'primary', variant: 'outline' })
const value = defineModel<string | number | null>()
const slots = defineSlots<{ leading?: () => unknown; trailing?: () => unknown }>()
const attrs = useAttrs()
const field = useFormField()
const fieldSize = useFieldSize(() => props.size)

const el = useTemplateRef<HTMLInputElement>('input')
const inputAttrs = computed(() => {
  const { class: _class, style: _style, 'data-slot': _slot, ...rest } = attrs
  return rest
})
const focus = (options?: FocusOptions) => el.value?.focus(options)
const leading = computed(() => !!(props.icon || slots.leading))
const trailing = computed(() => !!(props.trailingIcon || slots.trailing))

onMounted(() => {
  if (props.autofocus) setTimeout(() => focus())
})
defineExpose({ el, focus })
</script>

<template>
  <div
    :data-slot="attrs['data-slot'] ?? 'root'"
    :class="['base-input', ui?.root, attrs.class]"
    :style="attrs.style as string"
    :data-color="color"
    :data-variant="variant"
    :data-size="fieldSize"
    :data-leading="leading || undefined"
    :data-trailing="trailing || undefined"
  >
    <input
      :id="field?.id"
      ref="input"
      v-model="value"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-describedby="field?.describedBy.value"
      :aria-invalid="field?.invalid.value || undefined"
      v-bind="inputAttrs"
      data-slot="base"
      :class="['base-input-field', ui?.base]"
    />
    <span v-if="leading" data-slot="leading" :class="['base-input-leading', ui?.leading]">
      <slot name="leading"><BaseIcon :name="icon!" data-slot="leadingIcon" :class="['base-input-icon', ui?.leadingIcon]" /></slot>
    </span>
    <span v-if="trailing" data-slot="trailing" :class="['base-input-trailing', ui?.trailing]">
      <slot name="trailing"><BaseIcon :name="trailingIcon!" data-slot="trailingIcon" :class="['base-input-icon', ui?.trailingIcon]" /></slot>
    </span>
  </div>
</template>

<style scoped src="./styles/BaseInput.css"></style>
