import { onScopeDispose, ref, toValue, watch } from 'vue'
import type { MaybeRefOrGetter, Ref } from 'vue'
import { autoScroll, draggables, dropZone, watchDrags } from './dnd'
import { landingCallbacks } from './landing'
import type { DragItem, DropTargetOptions, Unregister } from '../../../types/drag'

type ElementTarget = MaybeRefOrGetter<Element | null | undefined>

/**
 * Dragging in a component: each registers on an element (a ref, or a getter that's nothing while
 * it shouldn't), again when it changes, and undoes it when it goes or the component does.
 */

function onElement(target: ElementTarget, register: (element: Element) => Unregister) {
  watch(
    () => toValue(target),
    (element, _, onCleanup) => {
      if (element) onCleanup(register(element))
    },
    { immediate: true, flush: 'post' },
  )
}

/**
 * Makes the elements matching `selector` inside `root` draggable, as they come and go: each carrying
 * `itemOf(element)`, asked as a drag starts, so it's never stale; where that's nothing, it doesn't drag.
 */
export function useDraggables(root: ElementTarget, selector: string, itemOf: (element: HTMLElement) => DragItem | null | undefined) {
  onElement(root, (element) => draggables(element, selector, (el) => ({ item: () => itemOf(el) ?? {}, canDrag: () => !!itemOf(el) })))
}

/**
 * Makes the element take drops of what `accepts(item)` allows, and says where one would land:
 * `find(at)` works it out from `{ item, x, y, element }` (or nothing), the ref returned holds it while a
 * drag is over, and `drop(where, at)` is called with it when one's let go there. `effect` is the cursor's.
 */
export function useDropTarget<Where>(target: ElementTarget, { accepts, effect, find, drop }: DropTargetOptions<Where>): Ref<Where | undefined> {
  const landing = ref<Where>() as Ref<Where | undefined>
  onElement(target, (element) => dropZone(element, { accepts, effect, ...landingCallbacks({ find, drop }, landing) }))
  return landing
}

/** Scrolls the element as a drag nears its edges. */
export const useAutoScroll = (target: ElementTarget) => onElement(target, autoScroll)

/** What's being dragged, anywhere, as `pick(item)` has it (the item itself, unless told), or nothing between drags. */
export function useDragging<Picked = DragItem>(pick: (item: DragItem) => Picked = (item) => item as Picked): Ref<Picked | undefined> {
  const dragging = ref<Picked>() as Ref<Picked | undefined>
  onScopeDispose(watchDrags({ start: (item) => (dragging.value = pick(item)), end: () => (dragging.value = undefined) }))
  return dragging
}
