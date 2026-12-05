import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: "A panel's head: 40px, its icon and name (or the default slot) at 12px, its `actions` quiet 28px icons on the right.",
  props: {
    icon: "The icon before the panel's name.",
    label: "The panel's name, when the default slot doesn't give one.",
    ui: 'Classes for its parts: `root` the head, `icon` its icon, `label` its name, `actions` around its actions.',
  },
  cssVariables: {
    '--editor-panel-head-height': 'Its height.',
    '--editor-panel-head-padding-inline': 'The room either side of it, before its icon and after its actions.',
    '--editor-panel-head-font-size': 'Its name’s size.',
  },
  usage: `<script setup lang="ts">
import { EditorIconButton, EditorPanelHead } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorPanelHead icon="i-lucide-panel-left" label="Layers">
    <template #actions>
      <EditorIconButton icon="i-lucide-plus" label="Add a layer" />
    </template>
  </EditorPanelHead>
</template>`,
}
