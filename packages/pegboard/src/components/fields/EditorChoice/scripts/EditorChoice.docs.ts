import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'One of a few items, picked in a toolbar, three ways as room allows (`as`): `buttons`, an icon button each, the chosen one raised; `cycle`, one button showing the chosen one, a click moving to the next; `menu`, one button opening the list, with `text` beside its icon (the value it stands for, say). `items` are `{ value, label, icon, tip?, turned? }`, `tip` what its tooltip says (its label when it has none), `turned` its icon on its side; `label` names the group, as `Preview` or `Width`.',
  props: {
    items:
      'The items, each `{ value, label, icon, tip?, turned? }`; `tip` is its tooltip, its label when left out; `turned` lays its icon on its side (a device on its side), on its button and in a menu.',
    label: 'Names the group, as `Preview` or `Width`, for its tooltips and a screen reader.',
    as: "How it's drawn: `buttons` (a button each), `cycle` (one, clicked to the next) or `menu`.",
    text: "Words beside the menu button's icon (the value it stands for, say), when `as` is `menu`.",
  },
  models: { modelValue: 'The chosen item’s value.' },
  tryIt: 'The same choice three ways: buttons, a button that cycles, and a menu.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { EditorChoice, EditorPill, type ChoiceValue } from '@curlytail/pegboard'

const scheme = ref<ChoiceValue>('light')
const schemes = [
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]
</script>

<template>
  <EditorPill>
    <EditorChoice v-model="scheme" :items="schemes" label="Scheme" />
  </EditorPill>
</template>`,
}
