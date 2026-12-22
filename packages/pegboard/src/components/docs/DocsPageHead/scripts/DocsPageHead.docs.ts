import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A docs page’s title, the line under it saying what the page is, and over it the group it’s in.',
  props: {
    title: 'The page’s title, its one `h1`.',
    description: 'A line saying what it’s about.',
    eyebrow: 'Its group’s name, over the title.',
    ui: 'Classes for its parts: `root`, `eyebrow`, `title`, `description`, `actions`.',
  },
  slots: { actions: 'Buttons under it, for the page: copying it, its source.' },
  usage: `<script setup lang="ts">
import { DocsPageHead } from '@curlytail/pegboard'
</script>

<template>
  <DocsPageHead title="Installing" description="From nothing to a first page." eyebrow="Getting started" />
</template>`,
}
