<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { pointerDrag } from '../../../features/drag/scripts/pointerDrag'
import { isRightToLeft, sideAsDrawn } from '../../../utils/direction'

const props = defineProps<{ size: number; min: number; max: number; label: string; edge: 'start' | 'end' }>()
const emit = defineEmits<{ resize: [width: number]; reset: [] }>()
const dragging = defineModel<boolean>('dragging', { default: false })

const STEP = 16
const handle = useTemplateRef<HTMLElement>('handle')

/** Which way along x makes what it resizes wider: away from its edge, flipped right to left. */
function growth(element: HTMLElement) {
  return sideAsDrawn(props.edge, isRightToLeft(element)) === 'right' ? 1 : -1
}

function press(event: PointerEvent) {
  if (event.button !== 0) return
  event.preventDefault()
  const element = handle.value!
  const start = { width: element.parentElement!.getBoundingClientRect().width, growth: growth(element) }
  dragging.value = true
  pointerDrag(event, {
    move: (_, { dx }) => emit('resize', start.width + dx * start.growth),
    end: () => (dragging.value = false),
  })
}

function keydown(event: KeyboardEvent) {
  const step = (event.shiftKey ? STEP * 4 : STEP) * growth(handle.value!)
  if (event.key === 'ArrowRight') emit('resize', props.size + step)
  else if (event.key === 'ArrowLeft') emit('resize', props.size - step)
  else if (event.key === 'Home') emit('resize', props.min)
  else if (event.key === 'End') emit('resize', props.max)
  else return
  event.preventDefault()
}
</script>

<template>
  <div
    ref="handle"
    role="separator"
    aria-orientation="vertical"
    tabindex="0"
    :aria-label="label"
    :aria-valuenow="Math.round(size)"
    :aria-valuemin="min"
    :aria-valuemax="max"
    data-slot="handle"
    class="dashboard-resize-handle"
    :data-edge="edge"
    :data-dragging="dragging || undefined"
    @pointerdown="press"
    @dblclick="emit('reset')"
    @keydown="keydown"
  />
</template>

<style scoped src="./styles/DashboardResizeHandle.css"></style>
