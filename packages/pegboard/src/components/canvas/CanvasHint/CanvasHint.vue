<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import type { CanvasHintProps } from './scripts/CanvasHint.types'

withDefaults(defineProps<CanvasHintProps>(), {
  tone: 'neutral',
})
</script>

<template>
  <div data-slot="root" :class="['canvas-hint', ui?.root]" :data-tone="tone" role="status">
    <span v-if="icon || label" data-slot="label" :class="['canvas-hint-label', ui?.label]"
      ><BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['canvas-hint-icon', ui?.icon]" />{{ label }}</span
    >
    <slot />
    <slot name="actions" />
  </div>
</template>

<style scoped src="./styles/CanvasHint.css"></style>
