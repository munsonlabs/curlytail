import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'Where a page is, as the steps to it: each a link back, the last the page itself.',
  props: {
    items: 'The steps, `{ label, icon?, to?, href?, onSelect? }`, the last where the page is.',
    separator: 'The icon between steps.',
    label: 'What a screen reader calls it.',
    ui: 'Classes for its parts: `root`, `list`, `item`, `link`, `current`, `separator`.',
  },
  events: { select: 'A step was picked, with the click.' },
  slots: { separator: 'Between steps, in place of the icon.' },
  cssVariables: { '--base-breadcrumb-font-size': 'Its words’ size.' },
  howItWorks: [
    'A step with `to` goes through the app’s vue-router, if it has one, as `BaseButton`’s links do; the last is marked `aria-current="page"`.',
  ],
  usage: `<script setup lang="ts">
import { BaseBreadcrumb, type BaseBreadcrumbItem } from '@munsonlabs/pegboard'

const path: BaseBreadcrumbItem[] = [
  { label: 'Sites', icon: 'i-lucide-house', href: '#/' },
  { label: 'The Daily', href: '#/daily' },
  { label: 'Home' },
]
</script>

<template>
  <BaseBreadcrumb :items="path" />
</template>`,
}
