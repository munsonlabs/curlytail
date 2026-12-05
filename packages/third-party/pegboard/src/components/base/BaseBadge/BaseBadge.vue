<script setup lang="ts">
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import type { BaseBadgeProps } from './scripts/BaseBadge.types'

withDefaults(defineProps<BaseBadgeProps>(), { color: 'primary', variant: 'solid', size: 'md' })
</script>

<template>
  <span data-slot="base" :class="['base-badge', ui?.base]" :data-color="color" :data-variant="variant" :data-size="size">
    <BaseIcon v-if="icon" :name="icon" data-slot="leadingIcon" :class="['base-badge-icon', ui?.leadingIcon]" />
    <slot
      ><span v-if="label !== undefined" data-slot="label" :class="['base-badge-label', ui?.label]">{{ label }}</span></slot
    >
  </span>
</template>

<style scoped src="./styles/BaseBadge.css"></style>
