import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A page’s steps: each heading slotted in numbered, down a line joining them, with what follows each under it.',
  props: {
    ui: 'Classes for its parts: `root`.',
  },
  slots: {
    default: 'The steps: an `h3` (or `h4`) for each, then what it says.',
  },
  usage: `<script setup lang="ts">
import { ProseSteps } from '@curlytail/pegboard'
</script>

<template>
  <ProseSteps>
    <h3>Install it</h3>
    <p>With npm.</p>
    <h3>Import it</h3>
    <p>Where your app starts.</p>
  </ProseSteps>
</template>`,
}
