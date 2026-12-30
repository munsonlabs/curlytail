<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { Widget } from '@curlytail/core'
import { BaseEmpty, BaseIcon, CanvasFrame, CanvasPlaceholder, remPx, SelectionFrame, useCanvasView } from '@curlytail/pegboard'
import { useDragging } from '@curlytail/pegboard/drag'
import FrameEdges from './FrameEdges.vue'
import type { FrameSide } from './FrameEdges.vue'
import { nodeSelector, pickedNode } from './pickedNode'
import { placeholderNote } from './placeholderNote'
import { sampleFromMatch } from './sampleFromMatch'
import { withPropValues } from '../component/withPropValues'
import { useEditorState } from '../state/createEditor'
import type { Frame } from '../types'

const editor = useEditorState()
const canvas = useTemplateRef<HTMLElement>('canvas')
const frames = useTemplateRef<HTMLElement>('frames')

// The canvas is the whole window, under the panels: what the docked ones cover, and a floating one's room, is left out of
// where the frames are centred, fitted and wrapped.
// A panel floating beside what's picked takes room at the end too, unless one's docked there, which it floats over.
const reserved = computed(() => {
  const docks = editor.docks
  const { start, end } = docks.inset.value
  const px = (taken: string) => (parseFloat(taken) ? (parseFloat(taken) + 0.75) * remPx() : 0)
  const floating = docks.openOn('end') || docks.sheet.value ? undefined : docks.floatingOpen.value[0]
  return { start: px(start), end: px(end) + (floating ? px(docks.panelWidth(floating)) + 12 : 0) }
})

// Room round the frames, on screen whatever the zoom: under the top bars, over the bottom one, and clear of the docks.
const ROOM = { top: 80, bottom: 112, side: 32 }
// Under an overlay covering the top (`coveredTop`), the frames sit from the top, this far below it, not centred under it.
const UNDER_COVER = 16
const contentStyle = computed(() => {
  const onScreen = (px: number) => `${px / editor.scale}px`
  return {
    zoom: editor.scale,
    '--canvas-scale': editor.scale,
    ...(editor.coveredTop > 0 && { marginTop: 0 }),
    paddingTop: onScreen(Math.max(ROOM.top, editor.coveredTop + UNDER_COVER)),
    paddingBottom: onScreen(ROOM.bottom),
    paddingInlineStart: onScreen(ROOM.side + reserved.value.start),
    paddingInlineEnd: onScreen(ROOM.side + reserved.value.end),
  }
})

let pinched = false
const { grid, space, panning } = useCanvasView(canvas, frames, {
  padding: () => ({ x: 160 + reserved.value.start + reserved.value.end, y: 200 }),
  scale: () => editor.scale,
  zoom: (value) => {
    pinched = true
    editor.zoom = value
  },
  fit: (value) => (editor.fitScale = value),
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
watch([() => editor.selectedId, () => editor.frameMode, () => editor.scale, reserved], () => {
  if (!pinched) void centre()
  pinched = false
})
// A phone's screen is narrower than a frame and its paper: it opens zoomed out, one frame across it.
const PHONE = 768
function fitAcross(view: HTMLElement) {
  const across = (view.clientWidth - reserved.value.start - reserved.value.end - MARGIN * 2) / (editor.width + MARGIN)
  if (view.clientWidth < PHONE && across < 1) editor.zoom = Math.max(0.25, Math.floor(across * 20) / 20)
}
// Scrolled down under an overlay as it opens or grows: back up, so the top of the frames shows below it.
watch(
  () => editor.coveredTop,
  async (covered) => {
    await nextTick()
    const view = canvas.value
    const drawn = frames.value?.getBoundingClientRect()
    if (!view || !drawn) return
    const under = covered + UNDER_COVER - (drawn.top - view.getBoundingClientRect().top)
    if (covered && under > 0) view.scrollBy({ top: -under })
  },
)
onMounted(() => {
  editor.canvas = canvas.value ?? undefined
  if (canvas.value) fitAcross(canvas.value)
  void centre()
})
onBeforeUnmount(() => (editor.canvas = undefined))

// In the capture phase, before any block hears it: while selecting, a click picks its node and never runs its action.
function pick(event: MouseEvent) {
  if (editor.pointer !== 'select') return
  const picked = pickedNode(event.target)
  // On the canvas round the frames, not a control there or a pan: nothing's picked.
  const onControl = event.target instanceof Element && event.target.closest('button, [role="separator"], input')
  if (!picked && !onControl && !space.value) editor.selectNode(undefined)
  if (!picked) return
  event.stopPropagation()
  event.preventDefault()
  if (picked.widgetId && picked.widgetId !== editor.selectedId && editor.widgets.some((widget) => widget.id === picked.widgetId))
    editor.select(picked.widgetId)
  editor.selectNode(picked.nodeId)
}

const hover = (event: MouseEvent) => (editor.hovered = pickedNode(event.target)?.nodeId)

const drawnKit = computed(() => withPropValues(editor.readerKit, () => editor.selected))

// Every frame but those whose widths are what they show draws at the width picked, so the one being edited drags it.
const resizable = computed(() => editor.frameMode !== 'widths' && editor.frameMode !== 'variants')
const dragging = ref(false)
// The frames sit from their left, so a drag from the left edge moves the view with it, the edge staying under the pointer.
function resize(frame: Frame, width: number, side: FrameSide) {
  const grown = width - frame.width
  editor.width = width
  if (side === 'left' && canvas.value) canvas.value.scrollLeft += grown * editor.scale
}

// What each frame draws by its rules, but where the frames are each a variant already, which their labels say.
function drawnVariant(frame: Frame): string | undefined {
  const drawn = editor.frameMode === 'variants' ? undefined : (frame.variant ?? editor.drawnWith[frame.key])
  return drawn && drawn !== 'base' ? drawn.split(' ').join(' + ') : undefined
}

// The frames wrap into rows as wide as the canvas shows at its zoom; while it fits, as at 100%, or fitting would change
// the rows, and the rows what fits, round and round. A row is never narrower than the widest frame and its padding.
const rows = computed(() => ({
  '--editor-canvas-row-scale': editor.zoom === 'fit' ? 1 : editor.scale,
  '--editor-canvas-reserved': `${reserved.value.start + reserved.value.end}px`,
  '--editor-canvas-widest': `${Math.max(0, ...editor.frames.map((frame) => frame.width)) + 32}px`,
}))

// Only what isn't as picked: a width the frame's drawn at other than the one chosen, which a Widths frame's label says.
const otherWidth = (frame: Frame) => editor.frameMode !== 'widths' && frame.width !== editor.width

function addSample() {
  if (editor.selected) editor.setSamples([...editor.samples, sampleFromMatch(editor.selected)])
}

// The widget draws the node, not this component, so the frame finds it by its id: in the focused frame, else in each.
function pickedElements() {
  if (!editor.node || !canvas.value) return []
  const selector = nodeSelector(editor.node)
  const focused = canvas.value.querySelectorAll(`[data-frame-focused] ${selector}`)
  return [...(focused.length ? focused : canvas.value.querySelectorAll(selector))]
}
const draggingBlock = useDragging((item) => (typeof item.node === 'string' ? item.node : undefined))
const pickedLabel = computed(() =>
  editor.selectedNode ? (editor.kit.blocks[editor.selectedNode.type]?.label ?? editor.selectedNode.type) : undefined,
)
</script>

<template>
  <div
    ref="canvas"
    class="editor-canvas editor-stage"
    :data-pointer="editor.pointer"
    :data-space="space || undefined"
    :data-panning="panning || undefined"
    :style="{ '--editor-stage-grid': `${grid}px` }"
    @click.capture="pick"
    @mouseover="hover"
    @mouseleave="editor.hovered = undefined"
  >
    <div class="editor-canvas-content" :style="contentStyle">
      <BaseEmpty
        v-if="!editor.selected"
        class="editor-canvas-empty"
        icon="i-lucide-square-dashed"
        title="No widget"
        description="Start one from the widget menu, top left."
        variant="none"
        size="sm"
      />
      <BaseEmpty
        v-else-if="!editor.previews.length"
        class="editor-canvas-empty"
        icon="i-lucide-square-dashed"
        title="No sample matches this widget"
        description="Its match takes none of the samples: add one it does, to draw it with."
        :actions="[{ label: 'Add a sample it matches', icon: 'i-lucide-plus', color: 'neutral', variant: 'soft', onClick: addSample }]"
        variant="none"
        size="sm"
      />
      <div v-else ref="frames" class="editor-canvas-frames" :style="rows">
        <CanvasFrame
          v-for="frame in editor.frames"
          :key="frame.key"
          class="editor-canvas-frame"
          :label="frame.label"
          :icon="frame.icon"
          :width="frame.width"
          :scheme="frame.scheme"
          :focused="frame.focused"
          :ui="{ paper: dragging ? 'editor-canvas-paper-dragged' : undefined }"
          :data-frame-focused="frame.focused || undefined"
          :data-frame-variant="frame.variant ?? editor.drawnWith[frame.key] ?? 'base'"
          @focus="frame.focus"
        >
          <Widget
            :kit="drawnKit"
            :context="editor.readerContext"
            :definition="editor.selected"
            :definitions="editor.widgets"
            :data="frame.data"
            :variant="frame.variant"
            :scheme="frame.scheme"
            :theme="editor.theme"
            @variant="(id) => (editor.drawnWith[frame.key] = id)"
          >
            <template v-if="editor.pointer === 'select'" #placeholder="standIn">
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
            :scale="editor.scale"
            @resize="(width, side) => resize(frame, width, side)"
            @dragging="dragging = $event"
          />
          <template #meta>
            <span v-if="drawnVariant(frame)" class="editor-canvas-variant" :title="`Drawn as ${drawnVariant(frame)}`">
              <BaseIcon name="i-lucide-git-branch" />{{ drawnVariant(frame) }}
            </span>
            <span v-if="otherWidth(frame)" class="editor-canvas-width" title="The width it’s drawn at">{{ frame.width }}</span>
            <BaseIcon :name="frame.scheme === 'dark' ? 'i-lucide-moon' : 'i-lucide-sun'" :aria-label="`Drawn ${frame.scheme}`" />
          </template>
        </CanvasFrame>
      </div>
    </div>
    <SelectionFrame
      :id="editor.node"
      :elements="pickedElements"
      :label="pickedLabel"
      :detail="editor.node"
      :scale="editor.scale"
      :hidden="!editor.node || editor.pointer === 'try' || dragging || !!draggingBlock"
    />
  </div>
</template>

<style scoped>
.editor-canvas {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: auto;
  container-type: size;
}

.editor-canvas[data-pointer='select'] :deep([data-node-id]) {
  cursor: pointer;
}

/* A region nobody filled, which a reader never sees, shown as a place to drop a block. */
.editor-canvas :deep(.w-region.is-empty) {
  display: flex;
  min-height: 3rem;
  border: 1px dashed color-mix(in oklab, var(--editor-primary) 50%, transparent);
  border-radius: 0.375rem;
}

.editor-canvas[data-space] {
  cursor: grab;
}

.editor-canvas[data-panning] {
  cursor: grabbing;
  user-select: none;
}

/* Centred both ways while it fits, the canvas not scrolling; once it doesn't, scrolling just far enough to reach each edge. */
.editor-canvas-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  width: fit-content;
  margin: auto;
}

/* The focused frame's width handles show while it's pointed at. */
.editor-canvas-frame:hover :deep(.frame-edge) {
  opacity: 1;
}

/* Following the pointer as an edge is dragged, not easing after it. */
:deep(.editor-canvas-paper-dragged) {
  transition: none;
}

.editor-canvas-variant {
  color: var(--editor-warning);
  display: flex;
  gap: 0.25rem;
  align-items: center;
}

/* Rows as wide as the canvas shows at its zoom, so several frames wrap onto the next rather than running off it. */
.editor-canvas-frames {
  display: flex;
  flex-wrap: wrap;
  gap: 3rem 2.5rem;
  align-items: flex-start;
  justify-content: center;
  /* Less the room fitting leaves round what it fits (pegboard's fitScale), so a fit keeps every row whole. */
  max-width: max(calc((100cqw - 160px - var(--editor-canvas-reserved)) / var(--editor-canvas-row-scale)), var(--editor-canvas-widest));
}
</style>
