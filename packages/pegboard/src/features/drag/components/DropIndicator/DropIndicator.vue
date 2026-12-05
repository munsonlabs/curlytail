<script setup lang="ts">
import type { DropIndicatorProps } from './scripts/DropIndicator.types'

defineProps<DropIndicatorProps>()
</script>

<template>
  <div
    v-if="at"
    data-slot="root"
    class="drop-indicator"
    :data-kind="at.kind"
    :data-fixed="fixed || undefined"
    :style="{ top: `${at.top}px`, left: `${at.left}px`, width: `${at.width}px`, height: `${at.height}px` }"
  />
</template>

<style scoped src="./styles/DropIndicator.css"></style>
