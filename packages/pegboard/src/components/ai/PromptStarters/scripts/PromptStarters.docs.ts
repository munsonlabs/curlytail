import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'What to start from, under a request to the AI: a card each, its icon in a tile of its colour (or a site’s own icon), its title and a line on it. Picking one starts the request with it.',
  props: {
    items: 'Each `{ id, title, description?, icon?, color?, site? }`: `color` tints its icon’s tile, `site` shows that site’s own icon.',
    columns: 'How many across on a wide screen, 3 unless this says otherwise; half that, at least one, on a phone.',
    label: 'What a screen reader calls the group: “Things to start from” unless this says otherwise.',
    loading:
      'Standing in while they load: a row of `columns` starters’ own cards, a skeleton where each icon, title and line will be (one line where a starter is as wide as the box), busy to a screen reader.',
    ui: 'Classes for its parts: `root`, `item`, `icon`, `title`, `description`.',
  },
  events: { pick: 'A starter picked, given whole.' },
  howItWorks: [
    'Each is a button, raised as a card is, lifting under the pointer with a ring of its colour; its icon tinted with it, mixed with the text so it reads in light and dark; a long line is cut at two.',
  ],
  usage: `<script setup lang="ts">
import { PromptStarters } from '@curlytail/pegboard'

const starters = [
  { id: 'scores', title: 'Live scores', description: 'A card for live football scores', icon: 'i-lucide-trophy', color: '#1fa971' },
  { id: 'site', title: 'Build from example.com', description: 'Its widgets and look', site: 'https://example.com' },
]
</script>

<template>
  <PromptStarters :items="starters" @pick="(starter) => console.log(starter.title)" />
</template>`,
}
