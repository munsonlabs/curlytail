<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useElementSize, useResizeObserver } from '@vueuse/core'
import { BaseButton, CanvasRulers, EditorPill, type Guide, type Rect, type SnapLine, snapRect, useShortcuts, useZoom } from '@munsonlabs/pegboard'
import { pointerDrag } from '@munsonlabs/pegboard/drag'

const view = useZoom()
useShortcuts(view.shortcuts)

const guides = ref<Guide[]>([
  { axis: 'x', at: 400 },
  { axis: 'y', at: 120 },
])
const boxes = ref([
  { id: 'card', label: 'Card', x: 80, y: 60, width: 180, height: 120 },
  { id: 'photo', label: 'Photo', x: 460, y: 220, width: 140, height: 140 },
  { id: 'button', label: 'Button', x: 140, y: 380, width: 200, height: 56 },
])
type Box = (typeof boxes.value)[number]
const selected = ref('card')
const lines = ref<SnapLine[]>([])

// Where the canvas's 0,0 is in the frame the rulers lie over: it moves as the canvas scrolls and zooms.
const frame = ref<HTMLElement>()
const scroller = ref<HTMLElement>()
const stage = ref<HTMLElement>()

// The canvas fills the room it's given at 100%, and never gets smaller than its boxes need.
const room = useElementSize(scroller)
const canvas = computed(() => ({ width: Math.max(600, room.width.value), height: Math.max(440, room.height.value) }))
const origin = ref({ x: 0, y: 0 })
function measureOrigin() {
  if (!frame.value || !stage.value) return
  const outer = frame.value.getBoundingClientRect()
  const inner = stage.value.getBoundingClientRect()
  origin.value = { x: inner.left - outer.left, y: inner.top - outer.top }
}
onMounted(measureOrigin)
useResizeObserver(frame, measureOrigin)
watch(view.scale, measureOrigin, { flush: 'post' })

const others = (id: string) => boxes.value.filter((box) => box.id !== id)
const place = (id: string, at: Pick<Rect, 'x' | 'y'>) => (boxes.value = boxes.value.map((box) => (box.id === id ? { ...box, ...at } : box)))

function dragBox(event: PointerEvent, box: Box) {
  if (event.button !== 0) return
  event.preventDefault()
  selected.value = box.id
  const scale = view.scale.value
  pointerDrag(event, {
    move: (_, { dx, dy }) => {
      const moved = { ...box, x: Math.round(box.x + dx / scale), y: Math.round(box.y + dy / scale) }
      // Six px on the screen, whatever the zoom.
      const snapped = snapRect(moved, { guides: guides.value, rects: others(box.id), threshold: 6 / scale })
      place(box.id, { x: snapped.x, y: snapped.y })
      lines.value = snapped.lines
    },
    end: () => (lines.value = []),
  })
}

const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
function nudge(event: KeyboardEvent, box: Box) {
  const arrow = ARROWS[event.key]
  if (!arrow) return
  event.preventDefault()
  const step = event.shiftKey ? 10 : 1
  place(box.id, { x: box.x + arrow[0] * step, y: box.y + arrow[1] * step })
}

function onWheel(event: WheelEvent) {
  if (!event.ctrlKey && !event.metaKey) return
  event.preventDefault()
  if (event.deltaY < 0) view.zoomIn()
  else view.zoomOut()
}
</script>

<template>
  <div ref="frame" class="rulers-demo">
    <div ref="scroller" class="rulers-demo-scroll" @scroll="measureOrigin" @wheel="onWheel">
      <div
        ref="stage"
        class="rulers-demo-stage"
        :style="{ width: `${canvas.width * view.scale.value}px`, height: `${canvas.height * view.scale.value}px` }"
      >
        <button
          v-for="box in boxes"
          :key="box.id"
          type="button"
          class="rulers-demo-box"
          :class="box.id === selected && 'rulers-demo-box--selected'"
          :style="{
            left: `${box.x * view.scale.value}px`,
            top: `${box.y * view.scale.value}px`,
            width: `${box.width * view.scale.value}px`,
            height: `${box.height * view.scale.value}px`,
          }"
          @pointerdown="dragBox($event, box)"
          @focus="selected = box.id"
          @keydown="nudge($event, box)"
        >
          {{ box.label }}
        </button>
      </div>
    </div>
    <CanvasRulers
      v-model:guides="guides"
      :scale="view.scale.value"
      :origin="origin"
      :highlight="boxes.find((box) => box.id === selected)"
      :lines="lines"
    />
    <EditorPill class="rulers-demo-zoom">
      <BaseButton icon="i-lucide-zoom-out" color="neutral" variant="ghost" aria-label="Zoom out" @click="view.zoomOut" />
      <span class="rulers-demo-zoom-level">{{ Math.round(view.scale.value * 100) }}%</span>
      <BaseButton icon="i-lucide-zoom-in" color="neutral" variant="ghost" aria-label="Zoom in" @click="view.zoomIn" />
    </EditorPill>
  </div>
</template>

<style scoped>
.rulers-demo {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: var(--editor-stage);
}
.rulers-demo-scroll {
  position: absolute;
  inset: 0;
  overflow: auto;
  /* Room for the rulers, and for the zoom below. */
  padding: 2.5rem 1.5rem 4.5rem 2.5rem;
}
.rulers-demo-stage {
  position: relative;
  border-radius: 0.25rem;
  background-color: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
.rulers-demo-box {
  position: absolute;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 0.375rem;
  background-color: var(--editor-primary-soft);
  color: var(--editor-text-muted);
  font-size: 0.75rem;
  cursor: grab;
  touch-action: none;
  outline: none;
}
.rulers-demo-box--selected {
  box-shadow: 0 0 0 1px var(--editor-primary);
  color: var(--editor-text);
}
.rulers-demo-box:focus-visible {
  box-shadow: 0 0 0 2px var(--editor-primary);
}
.rulers-demo-zoom {
  position: absolute;
  bottom: 0.75rem;
  left: 50%;
  translate: -50% 0;
}
.rulers-demo-zoom-level {
  min-width: 3rem;
  text-align: center;
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
}
</style>
