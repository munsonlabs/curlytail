import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'What a place says while it has nothing to show: an icon, a title, a line, and what to do about it.',
  props: {
    icon: 'Its icon, in a circle above the title.',
    title: 'What’s missing.',
    description: 'Why, or what to do.',
    actions: 'Its buttons, each a `BaseButton`’s props and an `onClick`.',
    variant: 'What it’s drawn on: `outline` a ringed box, `soft` a filled one, `subtle` both, `solid` ink, `none` nothing.',
    size: 'How big its icon, its words and its buttons are.',
    ui: 'Classes for its parts: `root` the box, `header` around its icon and words, `avatar` the circle, `icon`, `title`, `description`, `body` and `actions` around its buttons, `footer`.',
  },
  cssVariables: {
    '--base-empty-padding': 'Its padding; otherwise 16px, 24px from 40rem wide and 32px from 64rem.',
    '--base-empty-gap': 'The gap between its words, its buttons and its footer.',
    '--base-empty-radius': 'Its corners.',
    '--base-empty-avatar-size': 'The circle its icon is in.',
    '--base-empty-icon-size': 'Its icon’s size.',
  },
  slots: {
    leading: 'In place of its icon.',
    title: 'In place of its title.',
    description: 'In place of its description.',
    actions: 'In place of its buttons.',
    footer: 'Under everything.',
  },
  usage: `<script setup lang="ts">
import { BaseEmpty } from '@munsonlabs/pegboard'
</script>

<template>
  <BaseEmpty icon="i-lucide-history" title="No versions yet" description="Each one you publish is kept here." />
</template>`,
}
