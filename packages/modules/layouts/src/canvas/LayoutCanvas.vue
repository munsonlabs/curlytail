<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { Widget } from '@curlytail/core'
import { Layout } from '@curlytail/core/layout'
import { CanvasFrame, SelectionFrame } from '@curlytail/pegboard'
import { DragHandle, DropIndicator, indicatorFor, useDraggables, useDragging, useDropTarget } from '@curlytail/pegboard/drag'
import type { DropIndicatorShape } from '@curlytail/pegboard/drag'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import type { FillEntry, SizeField } from '../types'
import { slotCell, useSlotBox } from './slotBox'

const editor = useLayoutEditor()
const stage = useTemplateRef<HTMLElement>('stage')
const frame = useTemplateRef<HTMLElement>('frame')
const hovered = ref<string>()

const room = ref(0)
let observer: ResizeObserver | undefined
onMounted(() => {
  editor.canvas = stage.value ?? undefined
  observer = new ResizeObserver(([entry]) => (room.value = entry!.contentRect.width))
  observer.observe(stage.value!)
})
onBeforeUnmount(() => observer?.disconnect())
// Drawn smaller to fit, never narrower: its width is what picks the breakpoint.
const FRAME_PADDING = 32
const zoom = computed(() => (room.value ? Math.min(1, room.value / (editor.width + FRAME_PADDING)) : 1))
const columns = computed(() => editor.layout.columns ?? 12)
const variant = computed(() => (editor.pinned === 'auto' ? undefined : editor.pinned))

// An item no widget draws is said by its title, else its id.
const titleOf = (item: unknown) => {
  const read = item as { title?: unknown; id?: unknown } | null
  return String(read?.title ?? read?.id ?? 'An item')
}

const slotOf = (target: EventTarget | null) => (target as Element | null)?.closest?.<HTMLElement>('[data-slot]')?.dataset.slot
function pick(event: MouseEvent) {
  event.preventDefault()
  event.stopPropagation()
  editor.selected = slotOf(event.target)
}

const css = computed(() =>
  [
    '.layout-canvas-frame [data-slot] { border-radius: 1rem; }',
    // A repeating section's first pass marked, the passes after it faded, as what it goes on to draw.
    '.layout-canvas-frame [data-pass] { position: relative; }',
    '.layout-canvas-frame [data-pass="0"]::after { content: "↻ repeats"; position: absolute; top: -0.6rem; left: 0.75rem; padding: 0 0.4rem; border-radius: 999px; font-size: 10px; background: var(--editor-primary); color: var(--editor-surface); pointer-events: none; }',
    '.layout-canvas-frame [data-pass]:not([data-pass="0"]) { opacity: 0.45; }',
    hovered.value &&
      hovered.value !== editor.selected &&
      `.layout-canvas-frame [data-slot="${CSS.escape(hovered.value)}"] { outline: 1px dashed var(--editor-primary); outline-offset: 3px; }`,
    landing.value?.fill &&
      `.layout-canvas-frame [data-slot="${CSS.escape(landing.value.fill)}"] { outline: 2px dashed var(--editor-primary); outline-offset: 2px; background: color-mix(in oklab, var(--editor-primary) 8%, transparent); }`,
  ]
    .filter(Boolean)
    .join('\n'),
)

const box = useSlotBox(
  frame,
  () => editor.selected,
  () => [editor.layout, editor.width, editor.pinned, zoom.value],
)
const selectedCells = () => {
  const cell = editor.selected && frame.value ? slotCell(frame.value, editor.selected) : undefined
  return cell ? [cell] : []
}

let reach: ((delta: { dx: number; dy: number }) => number) | undefined
function startResize(field: SizeField) {
  const cell = editor.selected && frame.value ? slotCell(frame.value, editor.selected) : undefined
  const grid = frame.value?.querySelector('.w-layout')
  if (!cell || !grid) return
  const gap = parseFloat(getComputedStyle(grid).columnGap) || 0
  const scale = zoom.value
  const unit = (grid.getBoundingClientRect().width / scale + gap) / columns.value
  const rows = Number(/span (\d+)/.exec(cell.style.gridRow)?.[1]) || 1
  const { width, height } = cell.getBoundingClientRect()
  const rowUnit = (height / scale + gap) / rows
  reach = ({ dx, dy }) =>
    field === 'span'
      ? Math.max(1, Math.min(columns.value, Math.round((width / scale + dx / scale + gap) / unit)))
      : Math.max(1, Math.round((height / scale + dy / scale + gap) / rowUnit))
}
function resizeTo(field: SizeField, delta: { dx: number; dy: number }, done: boolean) {
  if (!reach || !editor.selected) return
  editor.resize({ id: editor.selected, field, value: reach(delta), done })
  if (done) reach = undefined
}
function nudge(field: SizeField, step: number) {
  if (!editor.selected) return
  const now = box.value?.[field] ?? 1
  editor.resize({ id: editor.selected, field, value: Math.max(1, Math.min(field === 'span' ? columns.value : Infinity, now + step)), done: true })
}

interface Landing {
  id?: string
  before?: boolean
  fill?: string
  indicator?: DropIndicatorShape
}
useDraggables(frame, '[data-slot]', (cell) => ({ slot: cell.dataset.slot }))
const draggingSlot = useDragging((item) => (typeof item.slot === 'string' ? item.slot : undefined))
function moveLanding(item: { slot?: unknown }, x: number, y: number): Landing | undefined {
  const cell = document.elementFromPoint(x, y)?.closest<HTMLElement>('.layout-canvas-frame [data-slot]')
  if (!cell || !frame.value || cell.dataset.slot === item.slot) return undefined
  const rect = cell.getBoundingClientRect()
  const outer = frame.value.getBoundingClientRect()
  const before = x < rect.left + rect.width / 2
  const scale = zoom.value
  const inFrame = {
    left: (rect.left - outer.left) / scale,
    top: (rect.top - outer.top) / scale,
    width: rect.width / scale,
    height: rect.height / scale,
  }
  return { id: cell.dataset.slot, before, indicator: indicatorFor(inFrame, before ? 'before' : 'after', { axis: 'x', thickness: 4 }) }
}
function fillLanding(x: number, y: number): Landing | undefined {
  const cell = document.elementFromPoint(x, y)?.closest<HTMLElement>('.layout-canvas-frame [data-slot]')
  return cell?.dataset.slot ? { fill: cell.dataset.slot } : undefined
}
const landing = useDropTarget<Landing>(frame, {
  accepts: (item) => typeof item.slot === 'string' || item.fill !== undefined,
  find: ({ item, x, y }) => (item.fill !== undefined ? fillLanding(x, y) : moveLanding(item, x, y)),
  drop: (where, { item }) => {
    if (where.fill) editor.fill({ id: where.fill, entry: item.fill as FillEntry })
    else if (where.id) editor.move({ id: String(item.slot), to: where.id, before: !!where.before })
  },
})
</script>

<template>
  <div ref="stage" class="layout-canvas">
    <div class="layout-canvas-zoom" :style="{ zoom, '--canvas-scale': zoom }">
      <CanvasFrame
        :label="editor.layout.name ?? editor.layout.id"
        icon="i-lucide-layout-panel-left"
        :width="editor.width"
        :scheme="editor.drawnScheme"
        focused
      >
        <div
          ref="frame"
          class="layout-canvas-frame"
          :style="{ width: `${editor.width}px` }"
          @click.capture="pick"
          @pointerover="hovered = slotOf($event.target)"
          @pointerleave="hovered = undefined"
        >
          <component :is="'style'">{{ css }}</component>
          <div class="layout-canvas-columns" :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }">
            <span v-for="column in columns" :key="column" class="layout-canvas-column" />
          </div>
          <Layout
            :kit="editor.props.kit"
            :layout="editor.layout"
            :items="editor.props.samples ?? []"
            :definitions="editor.definitions"
            :context="editor.context"
            :variant="variant"
            :scheme="editor.drawnScheme"
            show-empty
            class="layout-canvas-layout"
            @variant="editor.drawnWith = $event"
          >
            <template #item="{ item, definition, variant: drawnIn }">
              <article class="layout-canvas-card" :data-scheme="editor.drawnScheme">
                <Widget
                  :kit="editor.props.kit"
                  :definition="definition"
                  :definitions="definition ? undefined : editor.definitions"
                  :data="item"
                  :context="editor.context"
                  :variant="drawnIn"
                  :scheme="editor.drawnScheme"
                >
                  <template #fallback>
                    <p class="layout-canvas-unmatched">{{ titleOf(item) }}</p>
                  </template>
                </Widget>
              </article>
            </template>
            <template #empty="{ place }">
              <div class="layout-canvas-empty">#{{ place.id }}: no item it takes</div>
            </template>
          </Layout>
          <template v-if="box">
            <DragHandle
              axis="x"
              label="Its columns"
              title="Drag to change its span"
              :step="1"
              :value="box.span"
              :min="1"
              :max="columns"
              class="layout-canvas-handle"
              :style="{ left: `${box.left + box.width + 2}px`, top: `${box.top + box.height / 2 - 16}px` }"
              @start="startResize('span')"
              @move="(delta) => resizeTo('span', delta, false)"
              @end="(delta) => resizeTo('span', delta, true)"
              @nudge="(step) => nudge('span', step)"
            >
              <span class="layout-canvas-grip layout-canvas-grip-x" />
            </DragHandle>
            <DragHandle
              axis="y"
              label="Its rows"
              title="Drag to change its rows"
              :step="1"
              :value="box.rows"
              :min="1"
              class="layout-canvas-handle"
              :style="{ top: `${box.top + box.height + 2}px`, left: `${box.left + box.width / 2 - 20}px` }"
              @start="startResize('rows')"
              @move="(delta) => resizeTo('rows', delta, false)"
              @end="(delta) => resizeTo('rows', delta, true)"
              @nudge="(step) => nudge('rows', step)"
            >
              <span class="layout-canvas-grip layout-canvas-grip-y" />
            </DragHandle>
          </template>
          <DropIndicator :at="landing?.indicator" />
        </div>
      </CanvasFrame>
    </div>
    <SelectionFrame
      :id="editor.selected"
      :elements="selectedCells"
      label="Slot"
      :detail="editor.selected && `#${editor.selected}`"
      :scale="zoom"
      :hidden="!editor.selected || !!draggingSlot"
    />
  </div>
</template>

<style scoped>
.layout-canvas {
  min-width: 0;
  flex: 1;
}

.layout-canvas-zoom {
  display: flex;
  justify-content: center;
}

.layout-canvas-frame {
  position: relative;
}

.layout-canvas-columns {
  position: absolute;
  inset: 0;
  display: grid;
  /* The layout's own grid's gap: core's Layout spaces its columns so. */
  gap: var(--w-space-4);
  pointer-events: none;
}

.layout-canvas-column {
  border-radius: var(--editor-radius-base);
  background: color-mix(in oklab, var(--editor-primary) 6%, transparent);
}

.layout-canvas-layout {
  position: relative;
}

.layout-canvas-empty {
  display: flex;
  min-height: 6rem;
  flex: 1;
  align-items: center;
  justify-content: center;
  border: 1px dashed var(--editor-border-strong);
  border-radius: var(--editor-radius-surface);
  font-size: 0.75rem;
  color: var(--editor-text-muted);
}

.layout-canvas-unmatched {
  color: var(--editor-text-muted);
  font-size: 0.875rem;
  font-weight: 600;
}

/* Each item on a card light or dark as the page is drawn, as the widget editor's frames are, so a widget shows on it. */
.layout-canvas-card {
  height: 100%;
  padding: 1rem;
  border-radius: var(--editor-radius-surface);
  background-color: var(--editor-surface);
  box-shadow:
    0 0 0 1px var(--editor-border),
    0 1px 3px 0 #0000001a,
    0 1px 2px -1px #0000001a;
}

.layout-canvas-card[data-scheme='light'] {
  background-color: #fff;
}

.layout-canvas-card[data-scheme='dark'] {
  background-color: oklch(20.5% 0 0);
  box-shadow: 0 0 0 1px oklch(100% 0 0 / 0.1);
}

.layout-canvas-handle {
  position: absolute;
  z-index: 1;
  display: flex;
  padding: 0.25rem;
}

.layout-canvas-grip {
  border-radius: 999px;
  background: var(--editor-primary);
}

.layout-canvas-grip-x {
  width: 0.375rem;
  height: 2rem;
}

.layout-canvas-grip-y {
  width: 2rem;
  height: 0.375rem;
}
</style>
