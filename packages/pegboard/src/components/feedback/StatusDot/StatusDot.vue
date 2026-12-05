<script setup lang="ts">
import type { StatusDotProps } from './scripts/StatusDot.types'

withDefaults(defineProps<StatusDotProps>(), { color: 'neutral' })
</script>

<template>
  <span
    data-slot="root"
    :class="['status-dot', ui?.root]"
    :data-color="color"
    :data-halo="halo || undefined"
    :data-pulse="pulse || undefined"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  />
</template>

<style scoped src="./styles/StatusDot.css"></style>
