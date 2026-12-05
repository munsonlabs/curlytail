import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "The selection, as design tools draw it: a crisp outline with square corner handles, a `label` above (and a quieter `detail` beside it) and the size below, in the canvas's own pixels (`scale` is the zoom). `elements()` are what's selected, read again every frame, so the outline stays on them as they move and sharp at any zoom. It glides from one selection to the next when `id` changes.",
  props: {
    elements: "What's selected: a function giving its elements, read again every frame so the outline follows them.",
    id: 'Which selection it is: when it changes, the outline glides from the last one to the new.',
    label: "The name shown above the outline; nothing is shown there when it's empty.",
    detail: 'A quieter note beside the label.',
    scale: "The canvas's zoom, so the size below reads in the canvas's own pixels.",
    hidden: "Hides the outline and stops following what's selected.",
    ui: 'Classes for its parts: `root` each box, `outline` its line, `corner` each handle, `tag` its label above, `tagDetail` the quieter note, `size` the size below.',
  },
  howItWorks: [
    'You give it `elements()`, a function that finds what’s selected. It isn’t given elements, because elements come and go as the canvas redraws.',
    'While it’s shown, it runs a loop on `requestAnimationFrame` (VueUse’s `useRafFn`, which stops it as it’s hidden or gone): each frame it calls `elements()`, reads each one’s `getBoundingClientRect()`, and keeps the boxes.',
    'It only updates its own state when a box has actually changed (they’re compared as JSON), so a still selection costs one measurement a frame and no re-render.',
    'Each box is drawn with `position: fixed` at those exact screen pixels: an outline, four corner squares, a tag above and the size below. As it’s drawn outside the canvas’s zoom, the lines stay one pixel sharp at any zoom.',
    'The size is in the canvas’s own pixels: the measured size divided by `scale`.',
    'When `id` changes, it turns on a CSS transition for 260ms, so the frame glides from the old box to the new one, then turns it off again so it doesn’t lag while you drag.',
  ],
  tryIt: 'Click an element: the frame glides to it.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { SelectionFrame } from '@munsonlabs/pegboard'

const selected = ref('headline')
const elements = () => [...document.querySelectorAll('[data-node="' + selected.value + '"]')]
</script>

<template>
  <h2 data-node="headline" @click="selected = 'headline'">Night trains are back</h2>
  <p data-node="body" @click="selected = 'body'">Sleepers across Europe.</p>
  <SelectionFrame :id="selected" :elements="elements" :label="selected" />
</template>`,
}
