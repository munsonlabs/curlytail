<script setup lang="ts">
import { computed, nextTick, ref, toValue, watch } from 'vue'
import { useLabels } from '../../../composables/useLabels'
import { formatWhen } from '../../../utils/formatWhen'
import { rowAfterKey } from '../../../utils/rowAfterKey'
import { historyRows } from './scripts/historyRows'
import type { HistoryRow, UndoHistoryProps } from './scripts/UndoHistory.types'

const props = withDefaults(defineProps<UndoHistoryProps>(), {
  times: true,
})
const labels = useLabels()

const rows = computed(() =>
  historyRows(toValue(props.history.steps), toValue(props.history.position), props.startLabel ?? labels.value.undoHistoryStart),
)
const focused = ref(toValue(props.history.position))
const list = ref<HTMLElement>()

const buttons = () => [...(list.value?.querySelectorAll<HTMLElement>('.undo-history-row') ?? [])]

function moveFocus(event: KeyboardEvent, index: number) {
  const next = rowAfterKey(event.key, index, rows.value.length)
  if (next === undefined) return
  event.preventDefault()
  focused.value = next
  buttons()[next]?.focus()
}

function pick(row: HistoryRow) {
  focused.value = row.position
  props.history.goTo(row.position)
}

// Followed as it changes, so the row Tab lands on (and the one in view) is the current one.
watch(
  () => toValue(props.history.position),
  async (position) => {
    focused.value = position
    await nextTick()
    buttons()[position]?.scrollIntoView?.({ block: 'nearest' })
  },
)
</script>

<template>
  <ol ref="list" data-slot="root" :class="['undo-history', ui?.root]" :aria-label="label ?? labels.undoHistory">
    <li v-for="(row, index) in rows" :key="index" data-slot="item" :class="['undo-history-item', ui?.item]">
      <button
        type="button"
        data-slot="row"
        :class="['undo-history-row', ui?.row]"
        :data-state="row.state"
        :tabindex="index === focused ? 0 : -1"
        :aria-current="row.state === 'current' ? 'step' : undefined"
        @click="pick(row)"
        @keydown="moveFocus($event, index)"
        @focus="focused = index"
      >
        <span data-slot="mark" :class="['undo-history-mark', ui?.mark]" aria-hidden="true" />
        <span data-slot="label" :class="['undo-history-label', ui?.label]">{{ row.label }}</span>
        <time v-if="times && row.at" data-slot="time" :class="['undo-history-time', ui?.time]" :datetime="new Date(row.at).toISOString()">
          {{ formatWhen(row.at, 'time') }}
        </time>
      </button>
    </li>
  </ol>
</template>

<style scoped src="./styles/UndoHistory.css"></style>
