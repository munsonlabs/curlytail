<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useTimeoutFn } from '@vueuse/core'
import { useFixedFrame } from '../../../composables/useFixedFrame'
import { useWhileMoving } from '../../../composables/useWhileMoving'
import type { SelectionFrameProps } from './scripts/SelectionFrame.types'

type Box = { top: number; left: number; width: number; height: number }

const props = withDefaults(defineProps<SelectionFrameProps>(), {
  label: '',
  detail: '',
  scale: 1,
})

const boxes = ref<Box[]>([])
const fixedFrame = useFixedFrame()
function track(): boolean {
  const frame = fixedFrame()
  const next = (props.elements() ?? []).map((element) => {
    const { top, left, width, height } = element.getBoundingClientRect()
    return { top: top - frame.top, left: left - frame.left, width, height }
  })
  if (JSON.stringify(next) === JSON.stringify(boxes.value)) return false
  boxes.value = next
  return true
}
const tracking = useWhileMoving(track)
function follow(hidden: boolean | undefined) {
  tracking.stop()
  if (hidden) return void (boxes.value = [])
  tracking.start()
}
// What it frames is on the page only once it's mounted: on a server, nothing is.
onMounted(() => follow(props.hidden))
watch(() => props.hidden, follow)

// The glide from one selection to the next: only just after it changes, and only from one already drawn.
const gliding = ref(false)
const glide = useTimeoutFn(() => (gliding.value = false), 260, { immediate: false })
watch(
  () => props.id,
  (next, before) => {
    if (next === undefined || before === undefined || !boxes.value.length) return
    gliding.value = true
    glide.start()
  },
)

const size = (box: Box) => `${Math.round(box.width / props.scale)} × ${Math.round(box.height / props.scale)}`
const CORNERS = [
  { top: '-3.5px', left: '-3.5px' },
  { top: '-3.5px', right: '-3.5px' },
  { bottom: '-3.5px', left: '-3.5px' },
  { bottom: '-3.5px', right: '-3.5px' },
]
</script>

<template>
  <div
    v-for="(box, index) in boxes"
    :key="index"
    data-slot="root"
    :class="['selection-frame', ui?.root]"
    :data-moving="gliding || undefined"
    :style="{ top: `${box.top}px`, left: `${box.left}px`, width: `${box.width}px`, height: `${box.height}px` }"
  >
    <div data-slot="outline" :class="['selection-frame-outline', ui?.outline]" />
    <span v-for="(corner, c) in CORNERS" :key="c" data-slot="corner" :class="['selection-frame-corner', ui?.corner]" :style="corner" />
    <span v-if="!index && label" data-slot="tag" :class="['selection-frame-tag', ui?.tag]">
      {{ label }} <span v-if="detail" data-slot="tagDetail" :class="['selection-frame-tag-detail', ui?.tagDetail]">{{ detail }}</span>
    </span>
    <span v-if="!index" data-slot="size" :class="['selection-frame-size', ui?.size]">{{ size(box) }}</span>
  </div>
</template>

<style scoped src="./styles/SelectionFrame.css"></style>
