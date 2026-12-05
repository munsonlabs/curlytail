import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A small, quiet icon button (a prompt's close, a chip's attach): 22px, a 12px icon, quiet until it's hovered or pressed. `label` names it.",
  props: {
    icon: "The button's icon.",
    label: 'Names the button for a screen reader.',
  },
  cssVariables: {
    '--editor-icon-button-size': 'Its width and height (a panel’s head makes it 28px).',
    '--editor-icon-button-radius': 'Its corners.',
  },
  usage: `<script setup lang="ts">
import { EditorIconButton } from '@munsonlabs/pegboard'

const add = () => console.log('Added a layer')
</script>

<template>
  <EditorIconButton icon="i-lucide-plus" label="Add a layer" @click="add" />
</template>`,
}
