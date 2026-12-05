import type { PointerDragHandlers } from '../../../types/drag'

/**
 * Follows a press as it drags, from its `pointerdown`: `move(event, { dx, dy })` as it moves and
 * `end(event, { dx, dy })` when it's let go (or the browser takes it), each with how far it's come.
 * For gestures that aren't a drop: resizing, scrubbing a value, panning. Until it's let go, the press selects no text.
 */
export function pointerDrag(start: PointerEvent, { move, end }: PointerDragHandlers) {
  const delta = (event: PointerEvent) => ({ dx: event.clientX - start.clientX, dy: event.clientY - start.clientY })
  const onMove = (event: PointerEvent) => move?.(event, delta(event))
  // Dragging over the page would otherwise select the words it passes, as a press and a move do.
  const noSelecting = (event: Event) => event.preventDefault()
  const onUp = (event: PointerEvent) => {
    document.removeEventListener('selectstart', noSelecting)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onUp)
    end?.(event, delta(event))
  }
  document.addEventListener('selectstart', noSelecting)
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
}
