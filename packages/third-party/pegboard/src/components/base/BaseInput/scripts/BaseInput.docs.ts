import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A one-line field: an icon before or after, at a size, in a variant. `class` and `style` go on the box around it; any other attribute or listener (`aria-label`, `min`, `readonly`, `@keydown`, `@change`) on the `<input>` itself.',
  props: {
    type: 'The `<input>`’s type.',
    placeholder: 'What it says while it’s empty.',
    icon: 'An icon before what’s typed.',
    trailingIcon: 'An icon after it.',
    color: 'The ring it has while it’s focused: `error` for what’s wrong in it.',
    size: 'How big it is.',
    variant: '`outline` ringed, `soft` filled, `subtle` both, `ghost` filled when hovered, `none` bare.',
    disabled: 'Can’t be typed in.',
    autofocus: 'Focused once it’s drawn.',
    ui: 'Classes for its parts: `root` around it, `base` the `<input>`, `leading` and `trailing` around its icons, `leadingIcon`, `trailingIcon`.',
  },
  cssVariables: {
    '--base-input-height': 'The `<input>`’s height; otherwise its line and its padding’s.',
    '--base-input-font-size': 'Its text’s size, on any screen.',
    '--base-input-radius': 'Its corners.',
    '--base-input-soft-background': 'A `soft` one’s background, focused or not.',
    '--base-input-soft-hover-background': 'A `soft` one’s background while it’s hovered.',
  },
  models: { modelValue: 'What’s typed.' },
  slots: { leading: 'In place of its icon.', trailing: 'After what’s typed (a button, say).' },
  howItWorks: [
    'In a `BaseFormField`, it takes the field’s id, and is described by its description and its error.',
    'Its text is 1rem on a phone, so Safari doesn’t zoom into it, and smaller from 48rem wide up.',
    'Its `el` is the `<input>`, and its `focus()` focuses it.',
  ],
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseInput } from '@munsonlabs/pegboard'

const search = ref('')
</script>

<template>
  <BaseInput v-model="search" icon="i-lucide-search" placeholder="Find a page" aria-label="Find a page" />
</template>`,
}
