import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Something drawn small on a stage, as a card: a widget, a layout, a library by its first widget. Its preview at its own width, made small and centred; under it, its name (the whole card opens it), a line, and how it is, what can be done to it and a ⋯ menu at its end. It lifts under the pointer, its preview growing a little.',
  props: {
    title: 'Its name, which opens it: a link to `to`, or a button that emits `open`.',
    description: 'A line under its name: its id, how many it holds.',
    to: 'Where it opens, through the app’s router: its name a link. Left out, a button that emits `open`.',
    plain: 'Opening nothing, a card only to look at: its name plain words, and it doesn’t lift under the pointer.',
    width: 'How wide its preview is drawn before it’s made small, in px: 360.',
    scale: 'How small its preview is drawn: 0.5, a little more under the pointer.',
    as: 'The element it is: an `article` unless this says otherwise.',
    ui: 'Classes for its parts: `root`, `stage`, `preview`, `foot`, `names`, `title`, `description`, `status`, `actions`, `menu`.',
  },
  events: { open: 'Its name, or the card, clicked, with no `to`.' },
  slots: {
    default: 'Its preview, drawn at `width` and made small; nothing in it can be clicked.',
    stage:
      'On the stage as it is, the card’s height, in place of a preview: what draws at its own size, a skeleton while it loads, what to say when there’s none and a button to make one.',
    title: 'In place of its name.',
    description: 'In place of its line: words in two fonts, say.',
    status: 'How it is, before its actions: a `StatusDot` with its word.',
    actions: 'Icon buttons at its end.',
    menu: 'A ⋯ menu, last.',
  },
  cssVariables: {
    '--preview-card-height': 'How tall it is: 15rem.',
    '--preview-card-radius': 'Its corners: 14px.',
    '--preview-card-title-size': 'Its name’s size: 14px.',
    '--preview-card-foot-padding-inline': 'The room either side of its name and actions: 1rem.',
  },
  howItWorks: [
    'Its name’s `::after` covers the card, so a click anywhere opens it; what’s in `status`, `actions` and `menu`, and a link or button on its stage, sits over that, hovered and clicked on its own.',
    'Lifted and grown under a pointer that hovers, never under a finger; with less motion asked for, at once.',
  ],
  usage: `<script setup lang="ts">
import { BaseButton, PreviewCard, StatusDot } from '@curlytail/pegboard'
</script>

<template>
  <PreviewCard title="Article card" description="article-card" @open="console.log('open')">
    <div class="article">Rail strike called off</div>
    <template #status><StatusDot color="success">Live</StatusDot></template>
    <template #actions>
      <BaseButton icon="i-lucide-history" size="xs" color="neutral" variant="ghost" aria-label="Its versions" />
    </template>
  </PreviewCard>
</template>`,
}
