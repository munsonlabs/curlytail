import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Where things sit in a box, as design tools pick it: a 3×3 grid, across (`x`) and down (`y`), each `start`, `center` or `end`. The chosen cell is marked; `stretch` on an axis marks its whole row or column.',
  props: {
    label: 'Names the grid for a screen reader (the `alignGrid` label otherwise).',
    ui: 'Classes for its parts: `root` the grid, `cell` each button, `dot` the mark in it.',
  },
  models: { modelValue: 'Where it sits, `{ x, y }`.' },
  cssVariables: {
    '--align-grid-size': 'Its width and height.',
    '--align-grid-background': 'Its background, behind the cells.',
  },
  tryIt: 'Pick a cell to place it.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { AlignGrid, type Alignment } from '@munsonlabs/pegboard'

const align = ref<Alignment>({ x: 'center', y: 'start' })
</script>

<template>
  <AlignGrid v-model="align" label="Align" />
</template>`,
}
