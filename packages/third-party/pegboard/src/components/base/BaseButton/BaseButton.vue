<script setup lang="ts">
import { computed, useSlots } from 'vue'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import BaseSpinner from '../BaseSpinner/BaseSpinner.vue'
import { useRouteLink } from '../../../composables/useRouteLink'
import type { BaseButtonProps } from './scripts/BaseButton.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<BaseButtonProps>(), {
  color: 'primary',
  variant: 'solid',
  size: 'md',
  type: 'button',
})
const slots = useSlots()
const iconOnly = computed(() => props.square || (!props.label && !slots.default))
const iconAlone = computed(() => iconOnly.value && !(props.label && !slots.default) && !(props.trailingIcon && !slots.trailing))
const inactive = computed(() => props.disabled || props.loading)
const link = useRouteLink(
  () => props.to ?? props.href,
  () => props.target,
)
const isLink = computed(() => props.to !== undefined || props.href !== undefined)

// Bound before `$attrs`, so it stops the rest while it's inactive; `data-disabled` is bound after them, as a Reka UI
// trigger it's drawn as passes its own, unset while the trigger isn't disabled.
function click(event: MouseEvent) {
  if (inactive.value) {
    event.preventDefault()
    event.stopImmediatePropagation()
    return
  }
  link.navigate(event)
}
</script>

<template>
  <component
    :is="isLink ? 'a' : 'button'"
    :type="isLink ? undefined : type"
    :href="isLink && !inactive ? link.href.value : undefined"
    :target="isLink ? target : undefined"
    :rel="isLink ? link.rel.value : undefined"
    :disabled="isLink ? undefined : inactive"
    :aria-disabled="isLink && inactive ? 'true' : undefined"
    :role="isLink && inactive ? 'link' : undefined"
    :tabindex="isLink && inactive ? -1 : undefined"
    data-slot="base"
    :class="['base-button', ui?.base]"
    :data-color="color"
    :data-variant="variant"
    :data-size="size"
    :data-square="iconOnly || undefined"
    :data-icon-alone="iconAlone || undefined"
    :data-block="block || undefined"
    :data-loading="loading || undefined"
    @click="click"
    v-bind="$attrs"
    :data-disabled="inactive || undefined"
  >
    <slot name="leading">
      <BaseSpinner v-if="loading" data-slot="leadingIcon" :class="['base-button-spinner', ui?.leadingIcon]" />
      <BaseIcon v-else-if="icon" :name="icon" data-slot="leadingIcon" :class="['base-button-icon', ui?.leadingIcon]" />
    </slot>
    <slot>
      <span v-if="label" data-slot="label" :class="['base-button-label', ui?.label]">{{ label }}</span>
    </slot>
    <slot name="trailing">
      <BaseIcon
        v-if="trailingIcon"
        :name="trailingIcon"
        data-slot="trailingIcon"
        :class="['base-button-icon', 'base-button-trailing-icon', ui?.trailingIcon]"
      />
    </slot>
  </component>
</template>

<style scoped src="./styles/BaseButton.css"></style>
