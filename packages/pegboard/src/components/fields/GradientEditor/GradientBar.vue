<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { pointerDrag } from '../../../features/drag/scripts/pointerDrag'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { stopsBar } from './scripts/gradient'
import type { ChangeOptions } from '../../../types/fields'
import type { GradientStop } from './scripts/GradientEditor.types'

const props = withDefaults(
  defineProps<{
    stops: GradientStop[]
    selected?: number
    colourOf?: (value: string) => string
  }>(),
  {
    selected: 0,
    colourOf: (value: string) => value,
  },
)
const emit = defineEmits<{
  select: [index: number]
  move: [position: number, options?: ChangeOptions]
  add: [position: number]
  remove: []
}>()
const labels = useLabels()

const track = ref<HTMLElement | null>(null)
const percentAt = (clientX: number) => {
  const box = track.value!.getBoundingClientRect()
  return Math.round(Math.min(100, Math.max(0, ((clientX - box.left) / box.width) * 100)) * 10) / 10
}

// A press that began on a stop, let go on the bar, ends in a click there: that click adds nothing.
let pressedStop = false
function onBarClick(event: MouseEvent) {
  // A click on a stop is the stop's, as is the one Enter or Space makes on it.
  if (pressedStop || (event.target as Element).closest('.gradient-bar-stop')) return
  emit('add', percentAt(event.clientX))
}

function onStopPress(event: PointerEvent, index: number) {
  if (event.button !== 0) return
  pressedStop = true
  // Safari doesn't focus a button it presses (its mousedown moves the focus to the page): this one takes the keys next.
  event.preventDefault()
  const handle = event.currentTarget as HTMLElement
  handle.focus()
  emit('select', index)
  let first = true
  pointerDrag(event, {
    move: (moved) => {
      emit('move', percentAt(moved.clientX), first ? undefined : { record: false })
      first = false
    },
    // After the click that ends the press, which the bar hears only if it was let go there.
    end: () => setTimeout(() => (pressedStop = false), 0),
  })
}

function onStopKey(event: KeyboardEvent, index: number) {
  const stop = props.stops[index]
  const by = event.shiftKey ? 10 : 1
  const places: Record<string, number> = { ArrowLeft: stop.position - by, ArrowRight: stop.position + by, Home: 0, End: 100 }
  const to = places[event.key]
  if (to !== undefined) {
    event.preventDefault()
    emit('move', Math.min(100, Math.max(0, to)))
  } else if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault()
    emit('remove')
  }
}

// A stop moved past another changes place in the list: the focus goes with it, so the keys keep moving it.
watch(
  () => props.selected,
  async (index) => {
    await nextTick()
    const handles = track.value?.querySelectorAll<HTMLElement>('.gradient-bar-stop')
    if (track.value?.contains(document.activeElement) && handles?.[index] !== document.activeElement) handles?.[index]?.focus()
  },
)
</script>

<template>
  <div ref="track" class="gradient-bar" @click="onBarClick">
    <span class="gradient-bar-checks" aria-hidden="true" />
    <span
      class="gradient-bar-fill"
      :style="{ background: stopsBar(stops.map((stop) => ({ ...stop, colour: colourOf(stop.colour) }))) }"
      aria-hidden="true"
    />
    <button
      v-for="(stop, index) in stops"
      :key="index"
      type="button"
      role="slider"
      class="gradient-bar-stop"
      :data-selected="index === selected || undefined"
      :style="{ left: `${stop.position}%`, '--gradient-bar-stop-colour': colourOf(stop.colour) }"
      :aria-label="fillLabel(labels.gradientStop, { number: String(index + 1), colour: stop.colour })"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="stop.position"
      :aria-valuetext="`${stop.position}%`"
      @pointerdown="onStopPress($event, index)"
      @keydown="onStopKey($event, index)"
      @focus="emit('select', index)"
    />
  </div>
</template>

<style scoped src="./styles/GradientBar.css"></style>
