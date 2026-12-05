import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A box ticked or not, or part-ticked for a list some of which is: Reka UI’s checkbox, with a label and a line saying what it does. `class` and `style` go on what holds it; any other attribute or listener (`aria-label`, `id`) on the box itself.',
  props: {
    label: 'What ticking it means, its `<label>`.',
    description: 'A line under the label, saying more.',
    color: 'Its box while it’s ticked, and its ring while it’s focused: `neutral` for ink.',
    size: 'How big it is.',
    disabled: 'Can’t be ticked.',
    required: 'Must be ticked for its form to be sent.',
    name: 'Its name in a form.',
    value: 'What its form sends while it’s ticked.',
    ui: 'Classes for its parts: `root` around it, `base` the box, `indicator`, `icon`, `wrapper` around its words, `label`, `description`.',
  },
  cssVariables: {
    '--base-checkbox-box-size': 'The box’s width and height.',
    '--base-checkbox-radius': 'The box’s corners.',
  },
  models: { modelValue: "Whether it’s ticked: `true`, `false`, or `'indeterminate'` for part of a list." },
  slots: { label: 'In place of its label.', description: 'In place of its description.' },
  howItWorks: [
    'Space ticks it, as a click on it or its label does; one part-ticked is ticked by it.',
    'In a `BaseFormField`, it takes the field’s id and is described by it.',
    'Its `el` is the box, and its `focus()` focuses it.',
  ],
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseCheckbox } from '@munsonlabs/pegboard'

const agreed = ref(false)
</script>

<template>
  <BaseCheckbox v-model="agreed" label="Email me when it’s published" />
</template>`,
}
