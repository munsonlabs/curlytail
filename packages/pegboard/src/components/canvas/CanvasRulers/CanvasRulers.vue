<script setup lang="ts">
import { computed, ref } from 'vue'
import { useElementSize } from '@vueuse/core'
import { VisuallyHidden } from 'reka-ui'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import { pointerDrag } from '../../../features/drag/scripts/pointerDrag'
import { RULER_SIZE, canvasAt, guidesAfterDrag, rulerTicks, screenAt } from './scripts/rulers'
import type { Axis, Guide, SnapLine } from '../../../types/canvas'
import type { CanvasRulersProps, GuideDrag } from './scripts/CanvasRulers.types'

const props = withDefaults(defineProps<CanvasRulersProps>(), {
  scale: 1,
  origin: () => ({ x: 0, y: 0 }),
  lines: () => [],
})
const guides = defineModel<Guide[]>('guides', { default: () => [] })
const labels = useLabels()

const frame = ref<HTMLElement>()
const { width, height } = useElementSize(frame)

const ticks = computed(() => ({
  x: rulerTicks({ origin: props.origin.x, scale: props.scale, length: width.value }),
  y: rulerTicks({ origin: props.origin.y, scale: props.scale, length: height.value }),
}))

const onScreen = (axis: Axis, at: number) => screenAt(at, props.origin[axis], props.scale)
const guideStyle = (axis: Axis, at: number) => (axis === 'x' ? { left: `${onScreen('x', at)}px` } : { top: `${onScreen('y', at)}px` })

const highlightBands = computed(() => {
  const rect = props.highlight
  if (!rect) return undefined
  return {
    x: { left: `${onScreen('x', rect.x)}px`, width: `${rect.width * props.scale}px` },
    y: { top: `${onScreen('y', rect.y)}px`, height: `${rect.height * props.scale}px` },
  }
})

function lineStyle(line: SnapLine) {
  const along: Axis = line.axis === 'x' ? 'y' : 'x'
  const [start, size, end] = along === 'y' ? ['top', 'height', 'bottom'] : ['left', 'width', 'right']
  if (line.from === undefined) return guideStyle(line.axis, line.at)
  const extent = { [start]: `${onScreen(along, line.from)}px`, [size]: `${(line.to! - line.from) * props.scale}px`, [end]: 'auto' }
  return { ...guideStyle(line.axis, line.at), ...extent }
}

// A guide being dragged: a new one out of a ruler (no `index`) or one already there.
const dragged = ref<GuideDrag>()

function dragGuide(event: PointerEvent, axis: Axis, index?: number) {
  if (event.button !== 0) return
  event.preventDefault()
  event.stopPropagation()
  const follow = (pointer: PointerEvent) => {
    const box = frame.value!.getBoundingClientRect()
    const px = axis === 'x' ? pointer.clientX - box.left : pointer.clientY - box.top
    dragged.value = { index, axis, at: Math.round(canvasAt(px, props.origin[axis], props.scale)), onRuler: px < RULER_SIZE }
  }
  follow(event)
  pointerDrag(event, {
    move: follow,
    end: (pointer) => {
      follow(pointer)
      guides.value = guidesAfterDrag(guides.value, dragged.value!)
      dragged.value = undefined
    },
  })
}

function addGuideMidView(axis: Axis) {
  const length = axis === 'x' ? width.value : height.value
  guides.value = [...guides.value, { axis, at: Math.round(canvasAt(length / 2, props.origin[axis], props.scale)) }]
}

const NUDGES: Record<Axis, Record<string, number>> = { x: { ArrowLeft: -1, ArrowRight: 1 }, y: { ArrowUp: -1, ArrowDown: 1 } }
function onGuideKeydown(event: KeyboardEvent, index: number) {
  const guide = guides.value[index]
  if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault()
    guides.value = guides.value.filter((_, each) => each !== index)
    return
  }
  const sign = NUDGES[guide.axis][event.key]
  if (!sign) return
  event.preventDefault()
  const at = guide.at + sign * (event.shiftKey ? 10 : 1)
  guides.value = guides.value.map((each, position) => (position === index ? { ...guide, at } : each))
}

const isDragged = (index: number) => dragged.value?.index === index
</script>

<template>
  <div ref="frame" class="canvas-rulers" :style="{ '--canvas-rulers-size': `${RULER_SIZE}px` }">
    <span v-for="(line, index) in lines" :key="`line-${index}`" class="canvas-rulers-snap" :data-axis="line.axis" :style="lineStyle(line)" />
    <template v-for="(guide, index) in guides" :key="`guide-${index}`">
      <span
        v-if="!isDragged(index)"
        class="canvas-rulers-guide"
        :data-axis="guide.axis"
        :style="guideStyle(guide.axis, guide.at)"
        role="separator"
        tabindex="0"
        :aria-orientation="guide.axis === 'x' ? 'vertical' : 'horizontal'"
        :aria-label="fillLabel(labels.canvasRulersGuide, { axis: guide.axis, at: String(guide.at) })"
        :aria-valuenow="guide.at"
        @pointerdown="dragGuide($event, guide.axis, index)"
        @keydown="onGuideKeydown($event, index)"
      />
    </template>
    <span
      v-if="dragged"
      class="canvas-rulers-guide"
      :data-axis="dragged.axis"
      data-dragged
      :data-leaving="dragged.onRuler || undefined"
      :style="guideStyle(dragged.axis, dragged.at)"
    />

    <div
      class="canvas-rulers-ruler"
      data-side="top"
      role="button"
      tabindex="0"
      @pointerdown="dragGuide($event, 'y', undefined)"
      @keydown.enter.space.prevent="addGuideMidView('y')"
    >
      <VisuallyHidden>{{ labels.canvasRulersTop }}</VisuallyHidden>
      <span v-if="highlightBands" class="canvas-rulers-band" :style="highlightBands.x" />
      <span
        v-for="tick in ticks.x"
        :key="tick.value"
        class="canvas-rulers-tick"
        :data-major="tick.major || undefined"
        :style="{ left: `${tick.at}px` }"
      >
        <span v-if="tick.major" class="canvas-rulers-label" aria-hidden="true">{{ tick.value }}</span>
      </span>
      <span v-if="dragged?.axis === 'x'" class="canvas-rulers-reading" aria-hidden="true" :style="{ left: `${onScreen('x', dragged.at)}px` }">{{
        dragged.at
      }}</span>
    </div>
    <div
      class="canvas-rulers-ruler"
      data-side="left"
      role="button"
      tabindex="0"
      @pointerdown="dragGuide($event, 'x', undefined)"
      @keydown.enter.space.prevent="addGuideMidView('x')"
    >
      <VisuallyHidden>{{ labels.canvasRulersLeft }}</VisuallyHidden>
      <span v-if="highlightBands" class="canvas-rulers-band" :style="highlightBands.y" />
      <span
        v-for="tick in ticks.y"
        :key="tick.value"
        class="canvas-rulers-tick"
        :data-major="tick.major || undefined"
        :style="{ top: `${tick.at}px` }"
      >
        <span v-if="tick.major" class="canvas-rulers-label" aria-hidden="true">{{ tick.value }}</span>
      </span>
      <span v-if="dragged?.axis === 'y'" class="canvas-rulers-reading" aria-hidden="true" :style="{ top: `${onScreen('y', dragged.at)}px` }">{{
        dragged.at
      }}</span>
    </div>
    <span class="canvas-rulers-corner" />
  </div>
</template>

<style scoped src="./styles/CanvasRulers.css"></style>
