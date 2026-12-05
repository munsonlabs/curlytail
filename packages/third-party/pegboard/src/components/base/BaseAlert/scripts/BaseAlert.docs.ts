import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'A note that stands out from the page (something wrong, or worth knowing) with its icon, title and description.',
  props: {
    title: 'What it’s about.',
    description: 'Saying more, under the title.',
    icon: 'Its icon, before the words.',
    color: '`neutral` for ink and greys; the rest are their token’s colour.',
    variant: 'How much it stands out: `solid` most, `outline` least.',
    actions: 'Buttons under its words, each a `BaseButton`’s props and an `onClick`.',
    ui: 'Classes for its parts: `root` the alert, `icon`, `wrapper` around its words, `title`, `description`, `actions`.',
  },
  cssVariables: {
    '--base-alert-padding': 'Its padding.',
    '--base-alert-gap': 'The gap between its icon and its words.',
    '--base-alert-radius': 'Its corners.',
    '--base-alert-icon-size': 'Its icon’s size.',
  },
  slots: {
    leading: 'In place of its icon.',
    title: 'In place of its title.',
    description: 'In place of its description.',
    actions: 'In place of its buttons.',
  },
  usage: `<script setup lang="ts">
import { BaseAlert } from '@munsonlabs/pegboard'

const retry = () => console.log('Trying again')
</script>

<template>
  <BaseAlert
    icon="i-lucide-server-off"
    title="No server"
    description="Is the studio’s server running?"
    color="neutral"
    variant="subtle"
    :actions="[{ label: 'Try again', color: 'neutral', variant: 'outline', onClick: retry }]"
  />
</template>`,
}
