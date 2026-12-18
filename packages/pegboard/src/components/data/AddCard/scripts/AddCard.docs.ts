import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'The card after a grid of them that makes another: a plus, what it makes and a line on it, in a quiet outline the size of a `PreviewCard`, darkening under the pointer. A link to `to`, or a button.',
  props: {
    label: 'What it makes: “New library”.',
    description: 'A line under it, saying what that is.',
    icon: 'Its icon: a plus unless this says otherwise.',
    to: 'Where it goes, through the app’s router: a link. Left out, a button, for its `click`.',
    ui: 'Classes for its parts: `root`, `icon`, `label`, `description`.',
  },
  cssVariables: {
    '--add-card-height': 'How tall it is: 15rem, a preview card’s.',
    '--add-card-radius': 'Its corners: 14px.',
  },
  usage: `<script setup lang="ts">
import { AddCard } from '@curlytail/pegboard'
</script>

<template>
  <AddCard label="New library" description="A set of widgets an app loads" @click="console.log('new')" />
</template>`,
}
