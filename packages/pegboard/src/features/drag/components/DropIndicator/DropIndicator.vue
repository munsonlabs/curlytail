<script setup lang="ts">
import { useFixedFrame } from '../../../../composables/useFixedFrame'
import type { DropIndicatorProps } from './scripts/DropIndicator.types'

const props = defineProps<DropIndicatorProps>()
// Fixed, `at` is in the window's pixels, and the line is placed from the frame's corner.
const fixedFrame = useFixedFrame()
const corner = () => (props.fixed ? fixedFrame() : { top: 0, left: 0 })
</script>

<template>
  <div
    v-if="at"
    data-slot="root"
    class="drop-indicator"
    :data-kind="at.kind"
    :data-fixed="fixed || undefined"
    :style="{ top: `${at.top - corner().top}px`, left: `${at.left - corner().left}px`, width: `${at.width}px`, height: `${at.height}px` }"
  />
</template>

<style scoped src="./styles/DropIndicator.css"></style>
