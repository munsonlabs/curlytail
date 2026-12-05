import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A toolbar, floating: 28px controls in a 36px pill, 14px icons, 12.5px labels, whatever size its buttons were given. Place it with classes; `as` for another element (a `nav`).',
  props: {
    as: "The element it's drawn as, a `nav` say.",
  },
  usage: `<script setup lang="ts">
import { BaseButton, EditorPill } from '@munsonlabs/pegboard'
</script>

<template>
  <EditorPill>
    <BaseButton icon="i-lucide-undo-2" color="neutral" variant="ghost" aria-label="Undo" />
    <BaseButton icon="i-lucide-redo-2" color="neutral" variant="ghost" aria-label="Redo" />
    <BaseButton label="Publish" color="neutral" />
  </EditorPill>
</template>`,
}
