<script setup lang="ts">
import { ref } from 'vue'
import { DragHandle } from '@curlytail/pegboard/drag'
import { MAX_WIDTH, MIN_WIDTH, WIDTHS } from './options'
import { resizedWidth, SIZE_EDGES } from './resizedWidth'

export type FrameSide = 'left' | 'right'

const props = defineProps<{ width: number; scale: number }>()
const emit = defineEmits<{ resize: [width: number, side: FrameSide]; dragging: [on: boolean] }>()

const SIDES: FrameSide[] = ['left', 'right']
const STEP = 10
const SNAPS = [...SIZE_EDGES, ...WIDTHS.map((each) => each.value)]
// Moving right widens it from its right edge and narrows it from its left.
const outward = (side: FrameSide) => (side === 'right' ? 1 : -1)

const dragging = ref(false)
let from = 0
function start() {
  from = props.width
  dragging.value = true
  emit('dragging', true)
}
// Alt held lands anywhere: no snapping onto a size's edge or a preset.
const drag = (side: FrameSide, dx: number, event: PointerEvent) =>
  emit('resize', resizedWidth(from + (outward(side) * dx) / props.scale, event.altKey ? [] : SNAPS), side)
function end(side: FrameSide, dx: number, event: PointerEvent) {
  drag(side, dx, event)
  dragging.value = false
  emit('dragging', false)
}
const nudge = (side: FrameSide, by: number) => emit('resize', resizedWidth(props.width + outward(side) * by, []), side)
</script>

<template>
  <DragHandle
    v-for="side in SIDES"
    :key="side"
    axis="x"
    :step="STEP"
    :label="`The frame’s width, from its ${side} edge`"
    :value="width"
    :min="MIN_WIDTH"
    :max="MAX_WIDTH"
    class="frame-edge"
    :data-side="side"
    :data-dragging="dragging || undefined"
    @start="start"
    @move="({ dx }, event) => drag(side, dx, event)"
    @end="({ dx }, event) => end(side, dx, event)"
    @nudge="(by) => nudge(side, by)"
  />
</template>

<style scoped>
/* A short pill at mid-height beside each edge, the same size on screen whatever the zoom. */
.frame-edge {
  position: absolute;
  top: 50%;
  width: calc(0.375rem / var(--canvas-scale, 1));
  height: calc(3rem / var(--canvas-scale, 1));
  translate: 0 -50%;
  border-radius: 9999px;
  background-color: var(--editor-border-strong);
  opacity: 0;
  cursor: ew-resize;
  transition: opacity var(--editor-duration-fast) var(--editor-ease);
}

.frame-edge[data-side='left'] {
  left: calc(-0.75rem / var(--canvas-scale, 1));
}

.frame-edge[data-side='right'] {
  right: calc(-0.75rem / var(--canvas-scale, 1));
}

.frame-edge:hover,
.frame-edge:focus-visible,
.frame-edge[data-dragging] {
  opacity: 1;
}

.frame-edge:hover,
.frame-edge:focus-visible,
.frame-edge[data-dragging] {
  background-color: var(--editor-primary);
}
</style>
