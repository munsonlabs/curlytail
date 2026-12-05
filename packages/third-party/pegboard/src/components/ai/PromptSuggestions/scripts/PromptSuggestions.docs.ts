import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'Things to ask the AI, as a row of round pills under a prompt: picking one emits `pick` with its text.',
  props: {
    items: 'The suggestions: each a string, or `{ text, icon }`.',
    icon: "The icon of a suggestion that doesn't name its own.",
    align: 'Where the row sits: `center`, under a card, or `start`, as a list in a panel.',
    label: "The row's name, for a screen reader: the `promptSuggestionsLabel` label unless said.",
    ui: 'Classes for its parts: `root` the row, `item` each pill, `itemIcon` its icon.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { PromptField, PromptSuggestions } from '@munsonlabs/pegboard'

const prompt = ref('')
</script>

<template>
  <PromptField v-model="prompt" label="What to make">
    <template #after>
      <PromptSuggestions :items="['A card for live scores', 'A quote card']" @pick="prompt = $event" />
    </template>
  </PromptField>
</template>`,
}
