<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { useFixedFrame } from '../../../../composables/useFixedFrame'
import { useWhileMoving } from '../../../../composables/useWhileMoving'
import { isRightToLeft } from '../../../../utils/direction'
import { remPx } from '../../../../utils/remPx'
import type { DockFloatingProps } from './scripts/DockFloating.types'

const props = withDefaults(defineProps<DockFloatingProps>(), {
  around: (element: Element) => element,
  gap: 12,
  top: 60,
  bottom: 12,
})
const docks = reactive(props.docks)

const box = ref<HTMLElement>()
const place = ref<{ left: number; top: number }>()
const fixedFrame = useFixedFrame()

const px = (value: string) => (value.endsWith('rem') ? parseFloat(value) * remPx() : parseFloat(value))

function measure(): boolean {
  const element = props.anchor()
  if (!element) {
    place.value = undefined
    return false
  }
  const clear = props.around(element) ?? element
  // In the frame's pixels, from its corner, as the panel is placed there.
  const frame = fixedFrame()
  const sides = clear.getBoundingClientRect()
  const rect = { left: sides.left - frame.left, right: sides.right - frame.left, top: element.getBoundingClientRect().top - frame.top }
  const { gap } = props
  const width = px(docks.panelWidth(props.panel))
  const height = box.value?.getBoundingClientRect().height ?? 0
  // Right to left, the start side is drawn on the right, and the panel goes first toward the line's end, the left.
  const rightToLeft = isRightToLeft(element)
  const [onLeft, onRight] = rightToLeft ? (['end', 'start'] as const) : (['start', 'end'] as const)
  const from = px(docks.inset[onLeft]) + (docks.openOn(onLeft) ? gap * 2 : gap)
  const to = frame.width - px(docks.inset[onRight]) - (docks.openOn(onRight) ? gap * 2 : gap)
  const besideRight = rect.right + gap
  const besideLeft = rect.left - gap - width
  const fits = (left: number) => left >= from && left + width <= to
  const left = (rightToLeft ? [besideLeft, besideRight] : [besideRight, besideLeft]).find(fits) ?? Math.max(from, to - width)
  const top = Math.min(Math.max(props.top, rect.top), Math.max(props.top, frame.height - props.bottom - height))
  const next = { left: Math.round(left), top: Math.round(top) }
  if (next.left === place.value?.left && next.top === place.value?.top) return false
  place.value = next
  return true
}

// What it's beside moves under it: follow it a frame at a time while it moves.
const following = useWhileMoving(measure)
watch(
  () => !!props.anchor(),
  (anchored) => {
    following.stop()
    if (!anchored) return void (place.value = undefined)
    following.start()
  },
  { immediate: true },
)
</script>

<template>
  <div
    v-show="place"
    ref="box"
    data-slot="root"
    class="dock-floating"
    :data-dock-floating="panel.id"
    :style="{
      width: docks.panelWidth(panel),
      maxHeight: `calc(var(--editor-app-height) - ${top + bottom}px)`,
      left: `${place?.left ?? 0}px`,
      top: `${place?.top ?? 0}px`,
    }"
  >
    <slot />
  </div>
</template>

<style scoped src="./styles/DockFloating.css"></style>
