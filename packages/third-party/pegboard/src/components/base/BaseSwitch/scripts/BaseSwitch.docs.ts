import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A setting turned on or off: Reka UI’s switch, with a label and a line saying what it does. `class` and `style` go on what holds it; any other attribute or listener (`aria-label`, `id`) on the switch itself.',
  props: {
    label: 'What it turns on, its `<label>`.',
    description: 'A line under the label, saying more.',
    color: 'Its track while it’s on, and its ring while it’s focused: `neutral` for ink.',
    size: 'How big it is.',
    disabled: 'Can’t be turned.',
    required: 'Must be on for its form to be sent.',
    name: 'Its name in a form.',
    value: 'What its form sends while it’s on.',
    ui: 'Classes for its parts: `root` around it, `base` the track, `thumb`, `wrapper` around its words, `label`, `description`.',
  },
  cssVariables: {
    '--base-switch-track-width': 'The track’s width.',
    '--base-switch-thumb-size': 'The thumb’s width and height; the track is as tall as it and its padding.',
  },
  models: { modelValue: 'Whether it’s on.' },
  slots: { label: 'In place of its label.', description: 'In place of its description.' },
  howItWorks: [
    'Space or Enter turns it, as a click on it or its label does.',
    'In a `BaseFormField`, it takes the field’s id and is described by it.',
    'Its `el` is the switch, and its `focus()` focuses it.',
  ],
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseSwitch } from '@munsonlabs/pegboard'

const snap = ref(true)
</script>

<template>
  <BaseSwitch v-model="snap" label="Snap to the grid" description="Boxes jump to the nearest line." />
</template>`,
}
