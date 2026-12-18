<script setup lang="ts">
import { BaseSeparator } from '@curlytail/pegboard'
import { DragHandle } from '@curlytail/pegboard/drag'
import { MAX_WIDTH, MIN_WIDTH, WIDTHS } from './options'
import { resizedWidth } from './resizedWidth'

export type FrameSide = 'left' | 'right'

const props = defineProps<{ width: number; scale: number }>()
const emit = defineEmits<{ resize: [width: number, side: FrameSide]; dragging: [on: boolean] }>()

const SIDES: FrameSide[] = ['left', 'right']
const STEP = 10
const SNAPS = WIDTHS.map((each) => each.value)
// Moving right widens it from its right edge and narrows it from its left.
const outward = (side: FrameSide) => (side === 'right' ? 1 : -1)

let from = 0
function start() {
  from = props.width
  emit('dragging', true)
}
const drag = (side: FrameSide, dx: number) => emit('resize', resizedWidth(from + (outward(side) * dx) / props.scale, SNAPS), side)
function end(side: FrameSide, dx: number) {
  drag(side, dx)
  emit('dragging', false)
}
const nudge = (side: FrameSide, by: number) => emit('resize', resizedWidth(props.width + outward(side) * by, []), side)
</script>

<template>
  <DragHandle
    v-for="side in SIDES"
    :key="side"
    v-slot="{ lit }"
    axis="x"
    :step="STEP"
    :label="`The frame’s width, from its ${side} edge`"
    :value="width"
    :min="MIN_WIDTH"
    :max="MAX_WIDTH"
    class="frame-edge"
    :data-side="side"
    @start="start"
    @move="({ dx }) => drag(side, dx)"
    @end="({ dx }) => end(side, dx)"
    @nudge="(by) => nudge(side, by)"
  >
    <BaseSeparator v-if="lit" orientation="vertical" class="frame-edge-line" />
  </DragHandle>
</template>

<style scoped>
.frame-edge {
  position: absolute;
  inset-block: 0;
  display: flex;
  justify-content: center;
  width: 0.75rem;
  padding-block: 0.75rem;
}

.frame-edge[data-side='left'] {
  left: -0.375rem;
}

.frame-edge[data-side='right'] {
  right: -0.375rem;
}

.frame-edge-line {
  height: 100%;
}
</style>
