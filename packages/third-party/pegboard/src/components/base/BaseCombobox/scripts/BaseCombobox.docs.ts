import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'One of a list, or several, picked from a button whose list is searched as it’s typed in: Reka UI’s combobox, its items `{ label, value, icon, disabled, type }`. Attributes, `class` and `style` go on its button.',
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
    multiple: 'Picks several: each picked is ticked, and its value is a list.',
    createItem:
      "Offers what’s typed as an option of its own, picking which says `create`: when nothing matches, or with `always` (or `{ when: 'always' }`) when no option’s value is it. `{ position: 'top' }` puts it first.",
    searchInput: 'The field its list is searched by, at its top; `false` for none, or `{ placeholder }` (the `comboboxSearch` label unless said).',
    empty: 'What its list says when nothing’s in it: the `comboboxEmpty` label unless said.',
    content: 'Where its list sits: `side` (below, unless said), `align`, `sideOffset`, `collisionPadding`.',
    portal: 'Its list drawn over everything, at the end of `BaseApp` (of the page, outside one); or where it is.',
    ui: 'Classes for its parts: `base` the button, `leading`, `leadingIcon`, `value`, `placeholder`, `trailing`, `trailingIcon`; `content` the list, `focusScope` inside it, `input` its search, `empty`, `viewport`, `group`, `label`, `separator`, `item` each option, `itemLeadingIcon`, `itemWrapper`, `itemLabel`, `itemDescription`, `itemTrailing`, `itemTrailingIcon`.',
  },
  cssVariables: {
    '--base-combobox-height': 'Its button’s height; otherwise its line and its padding’s.',
    '--base-combobox-padding-block': 'Its button’s padding above and below.',
    '--base-combobox-padding-inline': 'Its button’s padding at the sides, outside its icons.',
    '--base-combobox-gap': 'The gap between its icons and its value.',
    '--base-combobox-font-size': 'Its value’s size, on any screen.',
    '--base-combobox-radius': 'Its button’s corners.',
    '--base-combobox-icon-size': 'Its icons’ size.',
    '--base-combobox-soft-background': 'A `soft` one’s background, focused or not.',
    '--base-combobox-soft-hover-background': 'A `soft` one’s background while it’s hovered.',
  },
  models: {
    modelValue: 'The picked option’s value, or a list of them when it’s `multiple`.',
    open: 'Whether its list is open.',
    searchTerm: 'What’s typed in its search, emptied once something’s picked or it closes.',
  },
  events: { create: 'What’s typed, picked as a new option: add it to `items`, and pick it.' },
  howItWorks: [
    'Its list keeps the options whose labels contain what’s typed (case and accents aside), the closest first: the same label, then one that starts with it.',
    'The arrows open it from its button; in it, they move through the options, Enter picks one and Escape closes: all Reka UI’s.',
    'In a `BaseFormField`, its button takes the field’s id, and is described by its description and its error.',
    'Its `el` is its button, and its `focus()` focuses it.',
  ],
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseCombobox } from '@munsonlabs/pegboard'

const sections = ref(['News', 'Sport', 'Culture'])
const section = ref('Sport')
const add = (label: string) => sections.value.push(label)
</script>

<template>
  <BaseCombobox v-model="section" :items="sections" create-item placeholder="Pick a section" aria-label="Section" @create="add" />
</template>`,
}
