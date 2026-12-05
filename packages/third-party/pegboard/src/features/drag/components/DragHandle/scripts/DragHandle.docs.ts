import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "An edge or a gap to drag: a side's width, a frame's, a split between two panels. It says when a press starts (`start`, to measure what it starts from), how far it's come (`move({ dx, dy })`) and when it's let go (`end({ dx, dy })`).",
  props: {
    axis: 'Which way it drags: `x` (an edge between columns) or `y` (between rows).',
    label: 'Names it for a screen reader.',
    step: 'How far an arrow key moves it, in px; without it, it only drags.',
    value: 'Where it is now, between `min` and `max`, for a screen reader: a width, or a share of a height.',
    min: 'The least `value` it can be.',
    max: 'The most `value` it can be.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { DragHandle } from '@munsonlabs/pegboard/drag'

const width = ref(18)
let from = width.value
</script>

<template>
  <div :style="{ position: 'relative', width: width + 'rem' }">
    A panel
    <DragHandle
      axis="x"
      label="Resize"
      :value="width"
      :min="12"
      :max="32"
      @start="from = width"
      @move="({ dx }) => (width = Math.min(32, Math.max(12, from + dx / 16)))"
      @nudge="(step) => (width += step)"
    />
  </div>
</template>`,
}
