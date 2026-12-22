import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'The pages before and after this one, as two cards with their titles and what each is about.',
  props: {
    previous: 'The page before: `{ title, to, description? }`.',
    next: 'The page after.',
    label: 'What it is, for a screen reader.',
    ui: 'Classes for its parts: `root`, `link`.',
  },
  usage: `<script setup lang="ts">
import { DocsPager } from '@curlytail/pegboard'
</script>

<template>
  <DocsPager :previous="{ title: 'Introduction', to: '/introduction' }" :next="{ title: 'Running it', to: '/running' }" />
</template>`,
}
