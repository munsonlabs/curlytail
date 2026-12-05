import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine'
import { draggable, dropTargetForElements, monitorForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element'
import type { ElementDropTargetEventBasePayload } from '@atlaskit/pragmatic-drag-and-drop/element/adapter'
import type { ObjectDirective } from 'vue'
import { holdBeforeDragging } from './longPress'
import type { DragBinding, DragSourceOptions, DragWatchers, DropAt, DropZoneOptions, Unregister } from '../../../types/drag'
import type { ScriptDocs } from '../../../types/docs'

/**
 * Dragging and dropping, over Pragmatic drag and drop: the only file that knows the library underneath. Each function
 * registers, and returns a function that undoes it.
 */

/**
 * Makes `element` draggable, carrying `item()`. A mouse drags it at once; a finger once it's held it still for a moment
 * (`longPress.ts`), so a finger that moves first scrolls the page.
 */
export function dragSource(element: HTMLElement, { item, canDrag = () => true, onStart, onEnd }: DragSourceOptions): Unregister {
  const hold = holdBeforeDragging(element)
  const stop = draggable({
    element,
    canDrag: () => hold.allows() && canDrag(),
    getInitialData: () => item(),
    onDragStart: () => onStart?.(),
    onDrop: () => onEnd?.(),
  })
  return combine(stop, hold.stop)
}

const at = ({ source, location, self }: ElementDropTargetEventBasePayload): DropAt => ({
  item: source.data,
  x: location.current.input.clientX,
  y: location.current.input.clientY,
  element: self.element,
})

/**
 * Makes `element` take drops of the items `accepts(item)` says yes to. `over` is called as a drag moves over it,
 * `leave` when it goes, and `drop` where it's let go: there, not where the last frame was, as a quick drag gets there
 * before a frame is drawn.
 */
export const dropZone = (element: Element, { accepts, over, leave, drop, effect = 'move' }: DropZoneOptions): Unregister =>
  dropTargetForElements({
    element,
    canDrop: ({ source }) => accepts(source.data),
    getDropEffect: ({ source }) => (typeof effect === 'function' ? effect(source.data) : effect),
    onDragEnter: (args) => over?.(at(args)),
    onDrag: (args) => over?.(at(args)),
    onDragLeave: () => leave?.(),
    onDrop: (args) => {
      leave?.()
      drop?.(at(args))
    },
  })

/** Scrolls `element` as a drag nears its edges. */
export const autoScroll = (element: Element): Unregister => autoScrollForElements({ element })

/** Hears every drag: `start(item)` and `end(item)`, wherever it's dropped (or not). */
export const watchDrags = ({ start, end }: DragWatchers): Unregister =>
  monitorForElements({
    onDragStart: ({ source }) => start?.(source.data),
    onDrop: ({ source }) => end?.(source.data),
  })

/**
 * Makes every element matching `selector` inside `root` draggable, as they come and go: for what
 * something else draws (a rendered tree's elements, a grid's cells), which can't register itself.
 * `options(element)` is `dragSource`'s, for that element, or nothing to leave it be.
 */
export function draggables(root: Element, selector: string, options: (element: HTMLElement) => DragSourceOptions | undefined): Unregister {
  const registered = new Map<HTMLElement, Unregister>()
  // Images and links drag themselves, natively: inside these, the drag is the element's.
  const quieted = new Set<Element>()
  const sync = () => {
    const now = new Set(root.querySelectorAll<HTMLElement>(selector))
    for (const [element, stop] of registered) {
      if (now.has(element)) continue
      stop()
      registered.delete(element)
    }
    for (const element of now) {
      if (registered.has(element)) continue
      const these = options(element)
      registered.set(element, these ? dragSource(element, these) : () => {})
    }
    for (const inner of root.querySelectorAll(`${selector} img, ${selector} a[href]`)) {
      if (inner.getAttribute('draggable') === 'false') continue
      inner.setAttribute('draggable', 'false')
      quieted.add(inner)
    }
  }
  sync()
  const observer = new MutationObserver(sync)
  observer.observe(root, { childList: true, subtree: true })
  return () => {
    observer.disconnect()
    registered.forEach((stop) => stop())
    registered.clear()
    quieted.forEach((inner) => inner.removeAttribute('draggable'))
  }
}

interface DragElement extends HTMLElement {
  drag?: DragValue
  stopDrag?: Unregister
}

type DragValue = DragBinding | null | false | undefined

function startDragging(element: DragElement) {
  element.stopDrag = dragSource(element, {
    item: () => (element.drag as DragBinding).item,
    onStart: () => (element.drag as DragBinding).onStart?.(),
    onEnd: () => (element.drag as DragBinding).onEnd?.(),
  })
}

/**
 * `v-drag="{ item, onStart, onEnd }"`: a templated element, draggable while its value is set (falsy, it
 * isn't, and keeps its own text selection and clicks).
 */
export const vDrag: ObjectDirective<DragElement, DragValue> = {
  mounted(element, { value }) {
    element.drag = value
    if (value) startDragging(element)
  },
  updated(element, { value }) {
    element.drag = value
    if (!value && element.stopDrag) {
      element.stopDrag()
      element.stopDrag = undefined
      element.draggable = false
    } else if (value && !element.stopDrag) startDragging(element)
  },
  unmounted: (element) => element.stopDrag?.(),
}

export { combine }

export const docs: ScriptDocs = {
  dragSource: {
    howItWorks: [
      'It’s built on Atlassian’s Pragmatic drag and drop, which uses the browser’s native drag events. `dragSource` and `dropZone` register an element, and each returns a function that undoes it.',
      'What’s dragged is plain data (`item()`), not an element. So the drop target decides what it means, and the same rules work wherever it’s dropped.',
      '`useDropTarget` asks your `find({ x, y })` where a drop would land, on every move. It keeps the answer as `landing`, and `DropIndicator` draws `landing.indicator` (from `indicatorFor`: a line before or after a row, or a box around it).',
      '`DragHandle` is separate: it follows a press with `pointerDrag` and reports how far it’s moved, for resizing rather than dropping.',
    ],
    tryIt: 'Drag a row to reorder it (on a phone, hold it first), or the grip to resize.',
    usage: `<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { dragSource, dropZone } from '@munsonlabs/pegboard/drag'

const card = useTemplateRef<HTMLElement>('card')
const bin = useTemplateRef<HTMLElement>('bin')
const dropped = ref('')
let undo: (() => void)[] = []

onMounted(() => {
  if (!card.value || !bin.value) return
  undo = [
    dragSource(card.value, { item: () => ({ id: 'card-1' }) }),
    dropZone(bin.value, { accepts: (item) => !!item.id, drop: ({ item }) => (dropped.value = String(item.id)) }),
  ]
})
onBeforeUnmount(() => undo.forEach((stop) => stop()))
</script>

<template>
  <div ref="card">Drag me</div>
  <div ref="bin">Drop here {{ dropped }}</div>
</template>`,
  },
}
