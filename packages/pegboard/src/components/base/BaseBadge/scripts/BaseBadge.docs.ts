import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A small label beside something (a count, a state), in a colour and a variant.',
  props: {
    label: 'What it says.',
    icon: 'Its icon, before the label.',
    color: '`neutral` for ink and greys; the rest are their token’s colour.',
    variant:
      'How much it stands out: `solid` most. `quiet` least, a pill of a state under a title: its colour faint over the surface, a hairline of it round it, its words in it, its icon small; `neutral` grey.',
    size: 'How big it is.',
    ui: 'Classes for its parts: `base` the badge, `label`, `leadingIcon`.',
  },
  cssVariables: {
    '--base-badge-padding-block': 'Its padding above and below.',
    '--base-badge-padding-inline': 'Its padding at the sides.',
    '--base-badge-gap': 'The gap between its icon and its label.',
    '--base-badge-font-size': 'Its label’s size.',
    '--base-badge-radius': 'Its corners.',
    '--base-badge-icon-size': 'Its icon’s size.',
  },
  slots: { default: 'In place of its label.' },
  usage: `<script setup lang="ts">
import { BaseBadge } from '@curlytail/pegboard'
</script>

<template>
  <BaseBadge label="Live" icon="i-lucide-wifi" color="success" variant="soft" />
</template>`,
}
