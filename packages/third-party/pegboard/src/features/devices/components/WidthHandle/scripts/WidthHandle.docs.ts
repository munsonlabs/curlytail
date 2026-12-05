import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A grip on an edge of something that's resized by it: a bar that grows as it's pointed at or held. Dragged, it sets `v-model:width` to the width the thing would be (the width when the drag began, plus how far it's gone, outwards from `side`), and emits `release` when it's let go; the parent says what the width becomes.",
  props: {
    side: "Which edge it's on, `left` or `right`: dragging away from that side makes it wider.",
    label: 'Names it for a screen reader (`widthHandleLabel`, from `BaseApp`’s labels, without it).',
    valueText: 'The width as a screen reader says it, as `390px`; the number alone when left empty.',
  },
  models: { width: 'The width of what it resizes: a drag sets it to that plus how far it’s come.' },
  events: { release: 'The drag is let go.', step: 'An arrow key: `1` for wider, `-1` for narrower.' },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { WidthHandle } from '@munsonlabs/pegboard/devices'

const width = ref(390)
</script>

<template>
  <div :style="{ position: 'relative', width: width + 'px' }">
    The page
    <WidthHandle v-model:width="width" side="right" label="Resize the page" :value-text="width + 'px'" @step="(direction) => (width += direction * 10)" />
  </div>
</template>`,
}
