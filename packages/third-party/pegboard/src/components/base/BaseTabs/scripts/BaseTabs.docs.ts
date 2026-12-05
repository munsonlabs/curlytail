import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'Tabs, one panel shown at a time: Reka UI’s tabs, its items (`{ value, label, icon?, disabled? }`), each one’s panel the slot named for its value.',
  props: {
    items: 'The tabs, each `{ value, label, icon?, disabled? }`.',
    color: 'The chosen tab’s colour: `neutral` for ink.',
    variant: '`pill`: the chosen tab filled in its colour, on a track; `link`: a line under the chosen one.',
    orientation: 'Which way the tabs run: in a row above the panel, or down its side.',
    size: 'How big the tabs are.',
    content: 'Draws the chosen tab’s panel; `false` for tabs alone, a switch between views drawn elsewhere.',
    label: 'Names the list of tabs for a screen reader.',
    ui: 'Classes for its parts: `root`, `list`, `indicator`, `trigger`, `leadingIcon`, `label`, `content`.',
  },
  cssVariables: {
    '--base-tabs-trigger-padding-block': 'A tab’s padding above and below.',
    '--base-tabs-trigger-padding-inline': 'A tab’s padding at the sides.',
    '--base-tabs-trigger-gap': 'The gap between a tab’s icon and its label.',
    '--base-tabs-trigger-font-size': 'A tab’s label’s size.',
    '--base-tabs-trigger-radius': 'A tab’s corners, and its panel’s, and the mark of a `pill` one.',
    '--base-tabs-icon-size': 'A tab’s icon’s size.',
    '--base-tabs-list-radius': 'The corners of a `pill` one’s track.',
    '--base-tabs-list-background': 'A `pill` one’s track: the field grey; none in a pill of its own.',
    '--base-tabs-list-padding': 'Round its tabs, inside the track.',
  },
  models: { modelValue: 'The chosen tab’s value: the first one’s, unless said.' },
  slots: {
    '[value]': 'A tab’s panel, by its value (`#layers`).',
    content: 'Any tab’s panel without a slot of its own, given its `item`.',
  },
  howItWorks: [
    'The arrows move between the tabs and choose the one they reach; Home and End go to the first and last; Tab moves into the panel: all Reka UI’s.',
    'Only the chosen tab’s panel is drawn, and its mark glides to it as another is chosen (at once, for a reader who’s asked for less motion).',
  ],
  tryIt: 'Pick a tab, then use the arrows from it.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseTabs } from '@munsonlabs/pegboard'

const tab = ref('layers')
const tabs = [
  { value: 'layers', label: 'Layers', icon: 'i-lucide-panel-left' },
  { value: 'assets', label: 'Assets', icon: 'i-lucide-images' },
]
</script>

<template>
  <BaseTabs v-model="tab" :items="tabs" label="Panels">
    <template #layers><p>The page’s layers.</p></template>
    <template #assets><p>Pictures and fonts.</p></template>
  </BaseTabs>
</template>`,
}
