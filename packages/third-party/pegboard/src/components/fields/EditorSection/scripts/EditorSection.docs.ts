import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A section of an inspector or a settings panel: a small-caps name that folds it away, a dot when something's changed it (`changed` names what), and its own actions, like an add, on the right.",
  props: {
    label: 'The name in its head, which folds it.',
    changed: 'What in it has changed, for the dot beside its name.',
    flush: "For a group in a list that pads itself, like a sidebar's: no padding at its sides, its name in line with the rows.",
    ui: 'Classes for its parts: `root`, `head`, `toggle` the button that folds it, `label`, `dot`, `chevron`, `body`.',
  },
  models: { open: 'Whether it’s open.' },
  cssVariables: {
    '--editor-section-padding-block': 'The room above and below it.',
    '--editor-section-padding-inline': 'The room at its sides.',
  },
  tryIt: 'Change the title: the dot shows the section changed. Fold it by its label.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseFormField, BaseInput, EditorSection } from '@munsonlabs/pegboard'

const title = ref('Rail strike called off')
</script>

<template>
  <EditorSection label="Content">
    <BaseFormField label="Title">
      <BaseInput v-model="title" size="sm" />
    </BaseFormField>
  </EditorSection>
</template>`,
}
