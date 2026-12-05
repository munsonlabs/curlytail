import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A row of an inspector: a field's `label` on the left, the field (the default slot, given the `id` to take) on the right, and a reset, shown when the value isn't its default, that emits `reset`. A `scrubbable` label is dragged left or right to change the value, as `NumberField`'s is: `scrub(steps, { record, event })`, `steps` counted from where the drag started (`scrub-start`), and only the first move recording an undo step. A `mixed` row (what's selected differs) says so, and opens its field when it's picked, for a value that sets them all.",
  props: {
    label: "The field's name, on the left.",
    name: "Names the field for a screen reader and in the reset's label, when `label` is too short to.",
    code: "Draws the label as code, for a CSS property or a token's name.",
    scrubbable: 'Lets the label be dragged to change the value (`scrub-start`, then `scrub`).',
    value: "The value, to say whether it's its default.",
    defaultValue: "What the value is when nothing sets it; the reset shows when the value isn't it.",
    changed: "Says whether there's something to reset, instead of comparing `value` with `defaultValue`.",
    resetLabel: "What the reset's tooltip says (the `inspectorRowReset` label otherwise).",
    mixed: "The things selected have different values: the row says so till one's set.",
    mixedLabel: 'What a mixed row says (the `inspectorRowMixed` label otherwise).',
    top: 'Puts the label at the top, beside a field taller than a line (a grid, a list).',
    ui: 'Classes for its parts: `root` the row, `label`, `field` around the field and its actions, `mixed` the button a mixed row shows.',
  },
  cssVariables: {
    '--inspector-row-label-width': 'How wide its label is.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseInput, InspectorRow } from '@munsonlabs/pegboard'

const gap = ref(8)
</script>

<template>
  <InspectorRow label="Gap" :value="gap" :default-value="8" @reset="gap = 8">
    <template #default="{ id }">
      <BaseInput :id="id" v-model.number="gap" type="number" size="xs" variant="soft" />
    </template>
  </InspectorRow>
</template>`,
}
