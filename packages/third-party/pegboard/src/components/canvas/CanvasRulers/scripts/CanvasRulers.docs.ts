import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A canvas's rulers, as design tools draw them: along the top and down the left, in the canvas's own units, following its zoom (`scale`) and where it's scrolled to (`origin`). Drag out of a ruler for a guide, drag a guide back onto it to take it away; a guide moves with the arrows and goes with Delete, and Enter on a ruler adds one mid-view. It lies over its positioned parent (the canvas's frame, beside what scrolls), and takes no clicks but its rulers' and guides'.",
  props: {
    scale: "The canvas's zoom: how many px one of its units is.",
    origin: "Where the canvas's 0,0 is, in px from the top-left of what the rulers lie over: it moves as the canvas scrolls.",
    highlight: "A rect on the canvas (`{ x, y, width, height }`) marked on both rulers, as what's selected is.",
    lines: "Lines over the canvas, as `snapRect` gives them, while something's snapped.",
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { CanvasRulers, type Guide } from '@munsonlabs/pegboard'

const guides = ref<Guide[]>([{ axis: 'x', at: 200 }])
</script>

<template>
  <div style="position: relative; height: 24rem">
    <CanvasRulers v-model:guides="guides" :scale="1" :origin="{ x: 24, y: 24 }" />
  </div>
</template>`,
}
