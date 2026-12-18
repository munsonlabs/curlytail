<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { Widget } from '@curlytail/core'
import { BaseEmpty, BaseIcon, CanvasFrame, CanvasPlaceholder, remPx, SelectionFrame, useCanvasView } from '@curlytail/pegboard'
import { useDragging } from '@curlytail/pegboard/drag'
import FrameEdges from './FrameEdges.vue'
import type { FrameSide } from './FrameEdges.vue'
import { pickedNode } from './pickedNode'
import { placeholderNote } from './placeholderNote'
import { nodeSelector } from './pickedNode'
import { sampleFromMatch } from './sampleFromMatch'
import { withPropValues } from '../component/withPropValues'
import { useStudioState } from '../state/createStudio'
import type { Frame } from '../types'

const studio = useStudioState()
const canvas = useTemplateRef<HTMLElement>('canvas')
const frames = useTemplateRef<HTMLElement>('frames')

// The canvas is the whole window, under the panels: what the docked ones cover, and a floating one's room, is left out of
// where the frames are centred, fitted and wrapped.
// A panel floating beside what's picked takes room at the end too, unless one's docked there, which it floats over.
const reserved = computed(() => {
  const docks = studio.docks
  const { start, end } = docks.inset.value
  const px = (taken: string) => (parseFloat(taken) ? (parseFloat(taken) + 0.75) * remPx() : 0)
  const floating = docks.openOn('end') || docks.sheet.value ? undefined : docks.floatingOpen.value[0]
  return { start: px(start), end: px(end) + (floating ? px(docks.panelWidth(floating)) + 12 : 0) }
})

// Room round the frames, on screen whatever the zoom: under the top bars, over the bottom one, and clear of the docks.
const ROOM = { top: 80, bottom: 112, side: 32 }
const contentStyle = computed(() => {
  const onScreen = (px: number) => `${px / studio.scale}px`
  return {
    zoom: studio.scale,
    '--canvas-scale': studio.scale,
    paddingTop: onScreen(ROOM.top),
    paddingBottom: onScreen(ROOM.bottom),
    paddingInlineStart: onScreen(ROOM.side + reserved.value.start),
    paddingInlineEnd: onScreen(ROOM.side + reserved.value.end),
  }
})

let pinched = false
const { grid, space, panning } = useCanvasView(canvas, frames, {
  padding: () => ({ x: 160 + reserved.value.start + reserved.value.end, y: 200 }),
  scale: () => studio.scale,
  zoom: (value) => {
    pinched = true
    studio.zoom = value
  },
  fit: (value) => (studio.fitScale = value),
})

const MARGIN = 32
async function centre() {
  await nextTick()
  const view = canvas.value
  const drawn = frames.value?.getBoundingClientRect()
  if (!view || !drawn) return
  const whole = view.getBoundingClientRect()
  const box = {
    left: whole.left + reserved.value.start,
    width: whole.width - reserved.value.start - reserved.value.end,
    top: whole.top,
    height: whole.height,
  }
  const left = drawn.width + MARGIN * 2 > box.width ? drawn.left - box.left - MARGIN : drawn.left + drawn.width / 2 - (box.left + box.width / 2)
  view.scrollBy({ left, top: drawn.top - box.top - Math.min(box.height / 6, MARGIN * 3) })
}
watch([() => studio.selectedId, () => studio.frameMode, () => studio.scale, reserved], () => {
  if (!pinched) void centre()
  pinched = false
})
// A phone's screen is narrower than a frame and its paper: it opens zoomed out, one frame across it.
const PHONE = 768
function fitAcross(view: HTMLElement) {
  const across = (view.clientWidth - reserved.value.start - reserved.value.end - MARGIN * 2) / (studio.width + MARGIN)
  if (view.clientWidth < PHONE && across < 1) studio.zoom = Math.max(0.25, Math.floor(across * 20) / 20)
}
onMounted(() => {
  studio.canvas = canvas.value ?? undefined
  if (canvas.value) fitAcross(canvas.value)
  void centre()
})
onBeforeUnmount(() => (studio.canvas = undefined))

// In the capture phase, before any block hears it: while selecting, a click picks its node and never runs its action.
function pick(event: MouseEvent) {
  if (studio.pointer !== 'select') return
  const picked = pickedNode(event.target)
  // On the canvas round the frames, not a control there or a pan: nothing's picked.
  const onControl = event.target instanceof Element && event.target.closest('button, [role="separator"], input')
  if (!picked && !onControl && !space.value) studio.selectNode(undefined)
  if (!picked) return
  event.stopPropagation()
  event.preventDefault()
  if (picked.widgetId && picked.widgetId !== studio.selectedId && studio.widgets.some((widget) => widget.id === picked.widgetId))
    studio.select(picked.widgetId)
  studio.selectNode(picked.nodeId)
}

const hover = (event: MouseEvent) => (studio.hovered = pickedNode(event.target)?.nodeId)

const drawnKit = computed(() => withPropValues(studio.readerKit, () => studio.selected))

// Every frame but those whose widths are what they show draws at the width picked, so the one being edited drags it.
const resizable = computed(() => studio.frameMode !== 'widths' && studio.frameMode !== 'variants')
const dragging = ref(false)
// The frames sit from their left, so a drag from the left edge moves the view with it, the edge staying under the pointer.
function resize(frame: Frame, width: number, side: FrameSide) {
  const grown = width - frame.width
  studio.width = width
  if (side === 'left' && canvas.value) canvas.value.scrollLeft += grown * studio.scale
}

// What each frame draws by its rules, but where the frames are each a variant already, which their labels say.
function drawnVariant(frame: Frame): string | undefined {
  const drawn = studio.frameMode === 'variants' ? undefined : (frame.variant ?? studio.drawnWith[frame.key])
  return drawn && drawn !== 'base' ? drawn.split(' ').join(' + ') : undefined
}

// The frames wrap into rows as wide as the canvas shows at its zoom; while it fits, as at 100%, or fitting would change
// the rows, and the rows what fits, round and round. A row is never narrower than the widest frame and its padding.
const rows = computed(() => ({
  '--studio-canvas-row-scale': studio.zoom === 'fit' ? 1 : studio.scale,
  '--studio-canvas-reserved': `${reserved.value.start + reserved.value.end}px`,
  '--studio-canvas-widest': `${Math.max(0, ...studio.frames.map((frame) => frame.width)) + 32}px`,
}))

// Only what isn't as picked: a width the frame's drawn at other than the one chosen, which a Widths frame's label says.
const otherWidth = (frame: Frame) => studio.frameMode !== 'widths' && frame.width !== studio.width

function addSample() {
  if (studio.selected) studio.setSamples([...studio.samples, sampleFromMatch(studio.selected)])
}

// The widget draws the node, not this component, so the frame finds it by its id: in the focused frame, else in each.
function pickedElements() {
  if (!studio.node || !canvas.value) return []
  const selector = nodeSelector(studio.node)
  const focused = canvas.value.querySelectorAll(`[data-frame-focused] ${selector}`)
  return [...(focused.length ? focused : canvas.value.querySelectorAll(selector))]
}
const draggingBlock = useDragging((item) => (typeof item.node === 'string' ? item.node : undefined))
const pickedLabel = computed(() =>
  studio.selectedNode ? (studio.kit.blocks[studio.selectedNode.type]?.label ?? studio.selectedNode.type) : undefined,
)
</script>

<template>
  <div
    ref="canvas"
    class="studio-canvas editor-stage"
    :data-pointer="studio.pointer"
    :data-space="space || undefined"
    :data-panning="panning || undefined"
    :style="{ '--editor-stage-grid': `${grid}px` }"
    @click.capture="pick"
    @mouseover="hover"
    @mouseleave="studio.hovered = undefined"
  >
    <div class="studio-canvas-content" :style="contentStyle">
      <slot>
        <BaseEmpty
          v-if="!studio.selected"
          class="studio-canvas-empty"
          icon="i-lucide-square-dashed"
          title="No widget"
          description="Start one from the widget menu, top left."
          variant="none"
          size="sm"
        />
        <BaseEmpty
          v-else-if="!studio.previews.length"
          class="studio-canvas-empty"
          icon="i-lucide-square-dashed"
          title="No sample matches this widget"
          description="Its match takes none of the samples: add one it does, to draw it with."
          :actions="[{ label: 'Add a sample it matches', icon: 'i-lucide-plus', color: 'neutral', variant: 'soft', onClick: addSample }]"
          variant="none"
          size="sm"
        />
        <div v-else ref="frames" class="studio-canvas-frames" :style="rows">
          <CanvasFrame
            v-for="frame in studio.frames"
            :key="frame.key"
            class="studio-canvas-frame"
            :label="frame.label"
            :icon="frame.icon"
            :width="frame.width"
            :scheme="frame.scheme"
            :focused="frame.focused"
            :ui="{ paper: dragging ? 'studio-canvas-paper-dragged' : undefined }"
            :data-frame-focused="frame.focused || undefined"
            :data-frame-variant="frame.variant ?? studio.drawnWith[frame.key] ?? 'base'"
            @focus="frame.focus"
          >
            <Widget
              :kit="drawnKit"
              :context="studio.readerContext"
              :definition="studio.selected"
              :definitions="studio.widgets"
              :data="frame.data"
              :variant="frame.variant"
              :scheme="frame.scheme"
              :theme="studio.theme"
              @variant="(id) => (studio.drawnWith[frame.key] = id)"
            >
              <template v-if="studio.pointer === 'select'" #placeholder="standIn">
                <CanvasPlaceholder
                  :label="standIn.block.label ?? standIn.block.type"
                  :note="placeholderNote(standIn)"
                  :tone="standIn.error === undefined ? 'neutral' : 'error'"
                />
              </template>
            </Widget>
            <FrameEdges
              v-if="frame.focused && resizable"
              :width="frame.width"
              :scale="studio.scale"
              @resize="(width, side) => resize(frame, width, side)"
              @dragging="dragging = $event"
            />
            <template #meta>
              <span v-if="drawnVariant(frame)" class="studio-canvas-variant" :title="`Drawn as ${drawnVariant(frame)}`">
                <BaseIcon name="i-lucide-git-branch" />{{ drawnVariant(frame) }}
              </span>
              <span v-if="otherWidth(frame)" class="studio-canvas-width" title="The width it’s drawn at">{{ frame.width }}</span>
              <BaseIcon :name="frame.scheme === 'dark' ? 'i-lucide-moon' : 'i-lucide-sun'" :aria-label="`Drawn ${frame.scheme}`" />
            </template>
          </CanvasFrame>
        </div>
      </slot>
    </div>
    <SelectionFrame
      :id="studio.node"
      :elements="pickedElements"
      :label="pickedLabel"
      :detail="studio.node"
      :scale="studio.scale"
      :hidden="!studio.node || studio.pointer === 'try' || dragging || !!draggingBlock"
    />
  </div>
</template>

<style scoped>
.studio-canvas {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: auto;
  container-type: size;
}

.studio-canvas[data-pointer='select'] :deep([data-node-id]) {
  cursor: pointer;
}

.studio-canvas[data-space] {
  cursor: grab;
}

.studio-canvas[data-panning] {
  cursor: grabbing;
  user-select: none;
}

/* Centred both ways while it fits, the canvas not scrolling; once it doesn't, scrolling just far enough to reach each edge. */
.studio-canvas-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  width: fit-content;
  margin: auto;
}

/* The focused frame's width handles show while it's pointed at. */
.studio-canvas-frame:hover :deep(.frame-edge) {
  opacity: 1;
}

/* Following the pointer as an edge is dragged, not easing after it. */
:deep(.studio-canvas-paper-dragged) {
  transition: none;
}

.studio-canvas-variant {
  color: var(--editor-warning);
  display: flex;
  gap: 0.25rem;
  align-items: center;
}

/* Rows as wide as the canvas shows at its zoom, so several frames wrap onto the next rather than running off it. */
.studio-canvas-frames {
  display: flex;
  flex-wrap: wrap;
  gap: 3rem 2.5rem;
  align-items: flex-start;
  justify-content: center;
  /* Less the room fitting leaves round what it fits (pegboard's fitScale), so a fit keeps every row whole. */
  max-width: max(calc((100cqw - 160px - var(--studio-canvas-reserved)) / var(--studio-canvas-row-scale)), var(--studio-canvas-widest));
}
</style>
