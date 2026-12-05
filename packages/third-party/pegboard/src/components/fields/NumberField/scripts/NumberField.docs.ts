import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A number as design tools edit one: its `label` dragged left or right changes it (Shift for ten steps at a time, Alt for a tenth of one), ↑ and ↓ step it (Shift for ten), and anything typed is read on Enter or leaving it, a sum too (`12+4`). It keeps a unit typed with it (`1.5rem`) when `units` allows it, the first being the one it's in otherwise. `update:modelValue(value, options)` gives the number and unit as one string (`12px`), or a number when it has none; a drag's moves after its first come with `{ record: false }`, so a drag is one undo step. Emptied, it gives `''`. What can't be read is marked, and put back on leaving it, unless it `allowText`.",
  props: {
    label: 'The short name before the number (`X`, `W`, `Blur`), which is dragged to change it.',
    name: 'Names the field for a screen reader, when `label` is too short to (`Horizontal offset` for `X`).',
    units: 'The units it takes, the first the one a number typed without one is in; none, for a plain number.',
    min: 'The least it can be.',
    max: 'The most it can be.',
    step: 'How much a step (an arrow, a drag of 6px) changes it.',
    placeholder: "What the field shows when it's empty, and steps from when it's a number (`16px`).",
    allowText: "Takes anything typed (`auto`, `var(--gap)`): what isn't a number is given as it's typed, rather than marked.",
    disabled: 'Stops it being changed.',
    modelValue: 'The value (`v-model`): a number, or a number and its unit (`12px`).',
    ui: 'Classes for its parts: `root` around it, `label` the name dragged, `input` the `<input>`.',
  },
  events: { 'update:modelValue': 'The value, and `{ record: false }` for a drag’s moves after its first.' },
  cssVariables: {
    '--number-field-height': 'Its height.',
    '--number-field-radius': 'Its corners.',
    '--number-field-font-size': 'Its text’s size.',
    '--number-field-background': 'Its background.',
    '--number-field-hover-background': 'Its background while it’s hovered.',
  },
  howItWorks: [
    'The label is dragged with `scrub` (from `/drag`): each 6px the pointer moves is a step, and only the first step records an undo, so one undo takes the whole drag back.',
    'Each move adds the steps since the last one, times Shift’s ten or Alt’s tenth as they are then, so pressing Shift part way through doesn’t jump.',
    'What’s typed is read on Enter or leaving the field by `readTyped`: numbers, units and `+ - * /` with brackets, worked out by a small parser, never `eval`. A sum keeps one unit throughout.',
    'A unit `units` doesn’t list, or anything that isn’t a number, marks the field and is put back on leaving it: nothing wrong is ever set.',
  ],
  tryIt: 'Drag a label left or right (Shift for ten, Alt for a tenth), press ↑ or ↓, or type 2rem or 12+4.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { NumberField } from '@munsonlabs/pegboard'

const width = ref('240px')
</script>

<template>
  <NumberField v-model="width" label="W" name="Width" :units="['px', 'rem', '%']" :min="0" />
</template>`,
}
