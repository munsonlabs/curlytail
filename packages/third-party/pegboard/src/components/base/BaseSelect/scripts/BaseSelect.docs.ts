import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'One of a list picked from a button that opens it: Reka UI’s select, in sizes and variants, its items `{ label, value, icon, disabled, type }`. Attributes, `class` and `style` go on its button.',
  props: {
    items:
      "Its options: strings, `{ label, value, icon, description, disabled }`, or groups of them with a line between; `type: 'label'` names a group, `type: 'separator'` is a line.",
    placeholder: 'What it says while nothing’s picked.',
    icon: 'An icon before the value.',
    trailingIcon: 'The icon after it, a chevron unless said.',
    color: 'The ring it has while it’s focused: `error` for what’s wrong in it.',
    size: 'How big it is, and its list’s options; in a `BaseFormField`, the field’s unless it’s said.',
    variant: '`outline` ringed, `soft` filled, `subtle` both, `ghost` filled when hovered, `none` bare.',
    disabled: 'Can’t be opened.',
    content: 'Where its list sits: `side` (below, unless said), `align`, `sideOffset`, `collisionPadding`.',
    portal: 'Its list drawn over everything, at the end of `BaseApp` (of the page, outside one); or where it is.',
    ui: 'Classes for its parts: `base` the button, `leading`, `leadingIcon`, `value`, `placeholder`, `trailing`, `trailingIcon`; `content` the list, `viewport`, `group`, `label`, `separator`, `item` each option, `itemLeadingIcon`, `itemWrapper`, `itemLabel`, `itemDescription`, `itemTrailing`, `itemTrailingIcon`.',
  },
  cssVariables: {
    '--base-select-height': 'Its button’s height; otherwise its line and its padding’s.',
    '--base-select-padding-block': 'Its button’s padding above and below.',
    '--base-select-padding-inline': 'Its button’s padding at the sides, outside its icons.',
    '--base-select-gap': 'The gap between its icons and its value.',
    '--base-select-font-size': 'Its value’s size, on any screen.',
    '--base-select-radius': 'Its button’s corners.',
    '--base-select-icon-size': 'Its icons’ size.',
    '--base-select-soft-background': 'A `soft` one’s background, focused or not.',
    '--base-select-soft-hover-background': 'A `soft` one’s background while it’s hovered.',
  },
  models: { modelValue: 'The picked option’s value.', open: 'Whether its list is open.' },
  howItWorks: [
    'Arrows move through the options, letters jump to one, Enter or Space picks it and Escape closes: all Reka UI’s.',
    'In a `BaseFormField`, its button takes the field’s id, and is described by its description and its error.',
    'Its `el` is its button, and its `focus()` focuses it.',
  ],
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseSelect } from '@munsonlabs/pegboard'

const align = ref('start')
</script>

<template>
  <BaseSelect v-model="align" :items="['start', 'center', 'end']" aria-label="Align" />
</template>`,
}
