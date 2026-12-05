import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'An undo history, listed: where it started, then each step by its label (and when it was made), the current one marked and those undone dimmed. Picking one goes there, undoing or redoing each step between; the arrows, Home and End move along the list.',
  props: {
    history: 'The history, as `useHistory` makes it: its `steps`, `position` and `goTo`.',
    startLabel: 'What the first row, before any change, says; the `undoHistoryStart` label otherwise.',
    times: 'Shows when each step was made.',
    label: 'What the list is called, for a screen reader; the `undoHistory` label otherwise.',
    ui: 'Classes for its parts: `root` the list, `item`, `row` (each step’s button, its `data-state` `done`, `current` or `undone`), `mark`, `label`, `time`.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, UndoHistory, useHistory } from '@munsonlabs/pegboard'

const count = ref(0)
const history = useHistory()

function add() {
  count.value++
  history.record('Add one', { undo: () => count.value--, redo: () => count.value++ })
}
</script>

<template>
  <BaseButton label="Add one" @click="add" />
  <UndoHistory :history="history" />
</template>`,
}
