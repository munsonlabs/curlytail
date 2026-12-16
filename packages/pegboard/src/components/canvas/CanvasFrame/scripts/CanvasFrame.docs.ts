import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "One frame on a canvas, as design tools draw an artboard: a tag over it (its `icon` and `label`, then what `#meta` says, a width or a scheme, at its end) and the paper below it, holding what's drawn `width` px wide. Several side by side are the same thing drawn different ways (a sample each, a width each); the one being edited is `focused`, the others quieter, each one's label a button that emits `focus`. `scheme` draws its paper light or dark, whatever the page's: the editor's surface in that scheme (its `.light` or `.dark`); without one, the page's.",
  props: {
    label: 'What it is: a sample’s name, a width’s.',
    icon: 'An icon before the label.',
    focused: 'Whether it’s the one being edited: drawn out, its label plain. The others are quieter, their label a button.',
    scheme: '`light` or `dark`: its paper the editor’s surface in that scheme, whatever the page’s. Left out, the page’s.',
    width: 'How wide what it holds is drawn, in px, its padding round that; left out, as wide as what’s in it.',
    ui: 'Classes for its parts: `root`, `tag`, `label`, `icon`, `labelText`, `meta`, `paper`.',
  },
  cssVariables: {
    '--canvas-scale':
      'The zoom of the canvas it’s drawn on (`1` unless it says), set on an ancestor that zooms it: its tag undoes it, so the tag stays the same size on screen at any zoom.',
  },
  events: { focus: 'Its label clicked while it isn’t the one focused.' },
  slots: { default: 'What it draws.', meta: 'At the tag’s end: a width, an icon for its scheme.' },
  tryIt: 'Click a quieter frame’s label to make it the one being edited.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { CanvasFrame } from '@curlytail/pegboard'

const focused = ref('light')
</script>

<template>
  <CanvasFrame
    v-for="scheme in ['light', 'dark'] as const"
    :key="scheme"
    :label="scheme === 'light' ? 'Light' : 'Dark'"
    :scheme="scheme"
    :width="280"
    :focused="focused === scheme"
    @focus="focused = scheme"
  >
    A widget, drawn {{ scheme }}
    <template #meta>280px</template>
  </CanvasFrame>
</template>`,
}
