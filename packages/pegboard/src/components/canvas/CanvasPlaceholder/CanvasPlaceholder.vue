<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import type { CanvasPlaceholderProps } from './scripts/CanvasPlaceholder.types'

withDefaults(defineProps<CanvasPlaceholderProps>(), { tone: 'neutral' })
</script>

<template>
  <div data-slot="root" :class="['canvas-placeholder', ui?.root]" :data-tone="tone">
    <span data-slot="label" :class="['canvas-placeholder-label', ui?.label]"
      ><BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['canvas-placeholder-icon', ui?.icon]" />{{ label }}</span
    >
    <span v-if="note" data-slot="note" :class="['canvas-placeholder-note', ui?.note]">{{ note }}</span>
  </div>
</template>

<style scoped src="./styles/CanvasPlaceholder.css"></style>
