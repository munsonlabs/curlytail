<script setup lang="ts">
import { computed, ref } from 'vue'
import { pointerDrag } from '../../scripts/pointerDrag'
import type { DragAxis, PointerDelta } from '../../../../types/drag'
import type { DragHandleProps } from './scripts/DragHandle.types'

const props = withDefaults(defineProps<DragHandleProps>(), {
  min: 0,
  max: 100,
})
const emit = defineEmits<{
  start: [event: PointerEvent]
  move: [delta: PointerDelta, event: PointerEvent]
  end: [delta: PointerDelta, event: PointerEvent]
  nudge: [step: number]
}>()

const dragging = ref(false)
const hovered = ref(false)
const focused = ref(false)
const lit = computed(() => dragging.value || hovered.value || focused.value)

function onPointerdown(event: PointerEvent) {
  if (event.button !== 0) return
  event.preventDefault()
  // A handle's press is its own: not a click on what's under it.
  event.stopPropagation()
  dragging.value = true
  emit('start', event)
  pointerDrag(event, {
    move: (moved, delta) => emit('move', delta, moved),
    end: (letGo, delta) => {
      dragging.value = false
      emit('end', delta, letGo)
    },
  })
}

const KEYS: Record<DragAxis, Record<string, number>> = { x: { ArrowLeft: -1, ArrowRight: 1 }, y: { ArrowUp: -1, ArrowDown: 1 } }
function onKeydown(event: KeyboardEvent) {
  if (!props.step) return
  const sign = KEYS[props.axis][event.key]
  if (!sign) return
  event.preventDefault()
  emit('nudge', sign * props.step)
}
</script>

<template>
  <span
    role="separator"
    :aria-orientation="axis === 'x' ? 'vertical' : 'horizontal'"
    :aria-label="label"
    :tabindex="step ? 0 : undefined"
    :aria-valuenow="value === undefined ? undefined : Math.round(value)"
    :aria-valuemin="value === undefined ? undefined : min"
    :aria-valuemax="value === undefined ? undefined : max"
    data-slot="root"
    class="drag-handle"
    :data-axis="axis"
    :data-lit="lit || undefined"
    @pointerdown="onPointerdown"
    @keydown="onKeydown"
    @pointerenter="hovered = true"
    @pointerleave="hovered = false"
    @focus="focused = true"
    @blur="focused = false"
  >
    <slot :lit="lit" :dragging="dragging" />
  </span>
</template>

<style scoped src="./styles/DragHandle.css"></style>
