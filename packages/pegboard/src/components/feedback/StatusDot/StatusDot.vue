<script setup lang="ts">
import { computed } from 'vue'
import type { StatusDotProps, StatusDotSlots } from './scripts/StatusDot.types'

const props = withDefaults(defineProps<StatusDotProps>(), { color: 'neutral' })
const slots = defineSlots<StatusDotSlots>()
const dot = computed(() => ({
  'data-color': props.color,
  'data-halo': props.halo || undefined,
  'data-pulse': props.pulse || undefined,
  role: props.label ? 'img' : undefined,
  'aria-label': props.label,
  'aria-hidden': props.label ? undefined : ('true' as const),
}))
</script>

<template>
  <span v-if="slots.default" data-slot="labelled" :class="['status-dot-labelled', ui?.labelled]">
    <span v-bind="dot" data-slot="root" :class="['status-dot', ui?.root]" /><slot />
  </span>
  <span v-else v-bind="dot" data-slot="root" :class="['status-dot', ui?.root]" />
</template>

<style scoped src="./styles/StatusDot.css"></style>
