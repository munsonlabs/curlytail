<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { Widget } from '@curlytail/core'
import { BaseEmpty, BaseIcon, CanvasFrame, CanvasPlaceholder, SelectionFrame, useCanvasView } from '@curlytail/pegboard'
import FrameEdges from './FrameEdges.vue'
import type { FrameSide } from './FrameEdges.vue'
import { pickedNode } from './pickedNode'
import { placeholderNote } from './placeholderNote'
import { sampleFromMatch } from './sampleFromMatch'
import { withPropValues } from '../component/withPropValues'
import { useStudio } from '../state/createStudio'
import type { Frame } from '../types'

const studio = useStudio()
const canvas = useTemplateRef<HTMLElement>('canvas')
const frames = useTemplateRef<HTMLElement>('frames')

let pinched = false
const { grid, space, panning } = useCanvasView(canvas, frames, {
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
  const box = view.getBoundingClientRect()
  const left = drawn.width + MARGIN * 2 > box.width ? drawn.left - box.left - MARGIN : drawn.left + drawn.width / 2 - (box.left + box.width / 2)
  view.scrollBy({ left, top: drawn.top - box.top - Math.min(box.height / 6, MARGIN * 3) })
}
watch([() => studio.selectedId, () => studio.frameMode, () => studio.scale], () => {
  if (!pinched) void centre()
  pinched = false
})
// A phone's screen is narrower than a frame and its paper: it opens zoomed out, one frame across it.
const PHONE = 768
function fitAcross(view: HTMLElement) {
  const across = (view.clientWidth - MARGIN * 2) / (studio.width + MARGIN)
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

function addSample() {
  if (studio.selected) studio.setSamples([...studio.samples, sampleFromMatch(studio.selected)])
}

// The widget draws the node, not this component, so the frame finds it by its id, as often as it's drawn.
const pickedElements = () => (studio.node && canvas.value ? [...canvas.value.querySelectorAll(`[data-node-id=${JSON.stringify(studio.node)}]`)] : [])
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
    <div class="studio-canvas-content" :style="{ zoom: studio.scale }">
      <slot>
        <BaseEmpty
          v-if="!studio.selected"
          class="studio-canvas-empty"
          icon="i-lucide-square-dashed"
          title="No widget open"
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
        <div v-else ref="frames" class="studio-canvas-frames">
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
              {{ frame.width }}
              <BaseIcon :name="frame.scheme === 'dark' ? 'i-lucide-moon' : 'i-lucide-sun'" :aria-label="`Drawn ${frame.scheme}`" />
            </template>
          </CanvasFrame>
        </div>
      </slot>
    </div>
    <SelectionFrame
      :id="studio.node"
      :elements="pickedElements"
      :label="studio.selectedNode?.type"
      :detail="studio.node"
      :scale="studio.scale"
      :hidden="!studio.node"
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

.studio-canvas-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: fit-content;
  min-width: 100%;
  margin: auto;
}

/* Following the pointer as an edge is dragged, not easing after it. */
:deep(.studio-canvas-paper-dragged) {
  transition: none;
}

.studio-canvas-variant {
  display: flex;
  gap: 0.25rem;
  align-items: center;
}

/* Room all round to scroll into: zoomed about any point, it stays where it was. */
.studio-canvas-frames {
  display: flex;
  gap: 2.5rem;
  align-items: flex-start;
  margin: 50cqh 50cqw;
}
</style>
