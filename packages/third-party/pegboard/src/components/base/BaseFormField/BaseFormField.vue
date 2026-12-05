<script setup lang="ts">
import { computed, useId } from 'vue'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import { provideFormField } from '../../../composables/useFormField'
import type { BaseFormFieldProps } from './scripts/BaseFormField.types'

const props = withDefaults(defineProps<BaseFormFieldProps>(), { orientation: 'vertical' })
const slots = defineSlots<{ default?: (props: { error?: string | boolean }) => unknown; label?: () => unknown; description?: () => unknown }>()

const id = useId()
const ids = { hint: `${id}-hint`, description: `${id}-description`, help: `${id}-help`, error: `${id}-error` }
const message = computed(() => (typeof props.error === 'string' ? props.error : undefined))
const describedBy = computed(
  () =>
    [props.hint && ids.hint, (props.description || slots.description) && ids.description, message.value ? ids.error : props.help && ids.help]
      .filter(Boolean)
      .join(' ') || undefined,
)
const invalid = computed(() => !!props.error)
const size = computed(() => props.size)
provideFormField({ id, describedBy, invalid, size })
</script>

<template>
  <div data-slot="root" :class="['base-form-field', ui?.root]" :data-size="size ?? 'md'" :data-orientation="orientation">
    <div
      v-if="label || hint || slots.label || description || slots.description"
      data-slot="wrapper"
      :class="['base-form-field-wrapper', ui?.wrapper]"
    >
      <BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['base-form-field-icon', ui?.icon]" />
      <div data-slot="labelWrapper" :class="['base-form-field-label-wrapper', ui?.labelWrapper]">
        <label :for="id" data-slot="label" :class="['base-form-field-label', ui?.label]" :data-required="required || undefined">
          <slot name="label">{{ label }}</slot>
        </label>
        <span v-if="hint" :id="ids.hint" data-slot="hint" :class="['base-form-field-hint', ui?.hint]">{{ hint }}</span>
      </div>
      <p
        v-if="description || slots.description"
        :id="ids.description"
        data-slot="description"
        :class="['base-form-field-description', ui?.description]"
      >
        <slot name="description">{{ description }}</slot>
      </p>
    </div>
    <div data-slot="container" :class="['base-form-field-container', ui?.container]">
      <slot :error="error" />
      <p v-if="message" :id="ids.error" data-slot="error" :class="['base-form-field-error', ui?.error]">{{ message }}</p>
      <p v-else-if="help" :id="ids.help" data-slot="help" :class="['base-form-field-help', ui?.help]">{{ help }}</p>
    </div>
  </div>
</template>

<style scoped src="./styles/BaseFormField.css"></style>
