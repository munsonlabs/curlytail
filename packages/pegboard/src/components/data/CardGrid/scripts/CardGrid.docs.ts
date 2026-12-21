import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Cards in a grid that fits the screen: one column on a phone, two from 640px, `columns` from 1024px, each as wide as the next and 1.5rem apart. For `PreviewCard`s, an `AddCard` last; `CardGridSkeleton` stands in for it, on the same grid, while they load.',
  props: {
    columns: 'How many across from 1024px: 3.',
    as: 'The element it is: a `div` unless this says otherwise (`ul`, `section`).',
    ui: 'Classes for its parts: `root`.',
  },
  slots: { default: 'The cards, a cell each.' },
  cssVariables: { '--card-grid-gap': 'The room between the cards: 1.5rem.' },
  usage: `<script setup lang="ts">
import { AddCard, CardGrid, PreviewCard } from '@curlytail/pegboard'

const pages = [
  { id: 'front', name: 'Front page' },
  { id: 'about', name: 'About' },
]
</script>

<template>
  <CardGrid :columns="4">
    <PreviewCard v-for="page in pages" :key="page.id" :title="page.name" :description="page.id" @open="console.log(page.id)" />
    <AddCard label="New page" @click="console.log('New page')" />
  </CardGrid>
</template>`,
}
