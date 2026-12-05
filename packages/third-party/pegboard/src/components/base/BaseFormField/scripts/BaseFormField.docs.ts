import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A field’s label, what it’s for and what’s wrong with it, around the field: a `BaseInput` or `BaseTextarea` in it is labelled and described by them.',
  props: {
    label: 'The field’s name, its `<label>`.',
    description: 'A line under the label, saying what it’s for.',
    icon: 'An icon before the label and its description, as a settings page’s rows have.',
    hint: 'A word at the label’s end (“Optional”).',
    help: 'A line under the field.',
    error: 'What’s wrong with what’s in it, under the field in red; `true` marks it wrong without a word.',
    required: 'Marks the label with an asterisk.',
    orientation:
      '`vertical`: the label over the field (the default). `horizontal`: the label, its icon and description in a column of 12rem at the start, the field and what’s under it beside them, once it has 40rem; stacked when it’s narrower, as on a phone.',
    size: 'How big its words are, and the field’s in it, unless that field has a size of its own.',
    ui: 'Classes for its parts: `root` around it all, `wrapper` around its label and description, `icon` before them, `labelWrapper` around its label and hint, `label`, `hint`, `description`, `container` around the field and what’s under it, `error`, `help`.',
  },
  cssVariables: {
    '--base-form-field-font-size': 'Its words’ size.',
    '--base-form-field-line-height': 'Its words’ line, as a ratio of their size, which the field in it inherits.',
  },
  howItWorks: [
    'Horizontal, it asks how wide it is itself (a size container), not the window, so it stacks in a narrow panel on a wide screen too; it fills what it’s in, never sized by what’s inside it.',
  ],
  slots: { default: 'The field.', label: 'In place of its label.', description: 'In place of its description.' },
  usage: `<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseFormField, BaseInput } from '@munsonlabs/pegboard'

const name = ref('')
const error = computed(() => (name.value.length > 20 ? 'Twenty letters at most.' : undefined))
</script>

<template>
  <BaseFormField label="Name" description="Shown above the card." :error="error">
    <BaseInput v-model="name" />
  </BaseFormField>
</template>`,
}
