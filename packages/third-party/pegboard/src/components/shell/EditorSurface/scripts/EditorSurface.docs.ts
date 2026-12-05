import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A floating surface (a panel, a popover, a card of controls): a hairline edge and a shadow; `float` for what floats over the rest, deeper.',
  props: {
    as: "The element it's drawn as, an `aside` say.",
    float: 'A deeper shadow, for what floats over the rest.',
  },
  tryIt: 'A panel’s surface and head, and the deeper surface of what floats.',
  usage: `<script setup lang="ts">
import { EditorPanelHead, EditorSurface } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorSurface>
    <EditorPanelHead icon="i-lucide-panel-left" label="Layers" />
    <p>A panel’s body.</p>
  </EditorSurface>
</template>`,
}
