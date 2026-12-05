import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'One of a few choices, each with its label and a line saying more: Reka UI’s radio group, as a list of dots or as cards to pick.',
  props: {
    items: 'Its choices: `{ label, value, description, icon, disabled }`, or strings that are their own label and value.',
    legend: 'What the choice is, above it.',
    orientation: 'Which way the choices run: down, or across.',
    variant: '`list`: a dot before each; `card`: each a box, filled in its colour when it’s picked.',
    indicator: 'Where the dot is: `start`, `end`, or `hidden` for none (a card’s words centred).',
    color: 'The picked choice’s colour: `neutral` for ink.',
    size: 'How big its dots and words are.',
    disabled: 'Can’t be changed.',
    required: 'Marks its legend with an asterisk.',
    name: 'Its name in a form.',
    ui: 'Classes for its parts: `root`, `fieldset`, `legend`, `item` each choice, `container` around its dot, `base` the dot, `indicator` its fill, `wrapper` around its words, `icon`, `label`, `description`.',
  },
  cssVariables: {
    '--base-radio-group-dot-size': 'A dot’s width and height.',
    '--base-radio-group-card-padding': 'A card’s padding.',
    '--base-radio-group-card-radius': 'A card’s corners.',
  },
  models: { modelValue: 'The picked choice’s value.' },
  slots: { label: 'In place of a choice’s label, given its `item`.', description: 'In place of a choice’s description, given its `item`.' },
  howItWorks: [
    'The arrows move between the choices and pick the one they reach; Tab leaves the group: all Reka UI’s.',
    'Its `el` is the group, and its `focus()` focuses the picked choice, or the first.',
  ],
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseRadioGroup } from '@munsonlabs/pegboard'

const plan = ref('free')
const plans = [
  { value: 'free', label: 'Free', description: 'One site.' },
  { value: 'pro', label: 'Pro', description: 'As many as you like.' },
]
</script>

<template>
  <BaseRadioGroup v-model="plan" :items="plans" legend="Plan" variant="card" />
</template>`,
}
