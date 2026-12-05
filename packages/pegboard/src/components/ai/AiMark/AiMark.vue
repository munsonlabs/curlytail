<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import type { AiMarkProps } from './scripts/AiMark.types'

withDefaults(defineProps<AiMarkProps>(), { icon: 'i-lucide-sparkles' })
</script>

<template>
  <span
    data-slot="root"
    :class="['ai-mark', ui?.root]"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  >
    <BaseIcon :name="icon" data-slot="icon" :class="['ai-mark-icon', ui?.icon]" />
  </span>
</template>

<style scoped src="./styles/AiMark.css"></style>
