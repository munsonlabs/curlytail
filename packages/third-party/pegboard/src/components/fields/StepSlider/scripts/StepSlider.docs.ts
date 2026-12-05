import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A value picked along named steps (a theme's space tokens, say) with a slider, the step's name beside it. A value that isn't one of them (typed elsewhere) puts the slider at the start and shows itself. A slide is one undo step: its moves after the first come with `{ record: false }`.",
  props: {
    modelValue: 'The value now (`v-model`): one of `steps`, or anything else, which puts the slider at the start.',
    steps: "The values it steps through, in order, a theme's space tokens say.",
    nameOf: 'How a value is named beside the slider: a token such as `var(--sm)` shows as `sm`.',
    label: 'Names the slider for a screen reader (the `stepSlider` label otherwise).',
    ui: 'Classes for its parts: `root` around it, `slider` the slider, `value` the name beside it.',
  },
  events: { 'update:modelValue': 'The step slid to, and `{ record: false }` for a slide’s moves after its first.' },
  cssVariables: {
    '--step-slider-value-width': 'How wide the name beside the slider is.',
  },
  tryIt: 'Slide along the named steps.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { StepSlider } from '@munsonlabs/pegboard'

const gap = ref('1rem')
</script>

<template>
  <StepSlider v-model="gap" :steps="['0', '0.5rem', '1rem', '2rem']" label="Gap" />
</template>`,
}
