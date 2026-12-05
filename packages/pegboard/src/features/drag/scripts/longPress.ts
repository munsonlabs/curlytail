/**
 * A finger's drag starts with a long press, as a phone's do: held still for a moment, what's under it lifts and can be
 * dragged; moved first, it's a scroll, and the page's own. A mouse drags at once, as it always has.
 */

/** How long, in ms, a finger holds still before what it's on lifts. */
export const HOLD_FOR = 400
/** How far, in px, a finger can move while it's held and still be holding still. */
const HOLD_WITHIN = 8

/**
 * Waits for the finger that pressed (`event`, a `pointerdown`) to hold still: `lift()` once it has held `HOLD_FOR` ms
 * without moving more than `HOLD_WITHIN` px. Moved further first, or let go, nothing happens. Returns a function that
 * stops waiting.
 */
export function whenHeld(event: PointerEvent, lift: () => void): () => void {
  const onMove = (move: PointerEvent) => {
    if (move.pointerId === event.pointerId && Math.hypot(move.clientX - event.clientX, move.clientY - event.clientY) > HOLD_WITHIN) stop()
  }
  const timer = setTimeout(() => {
    stop()
    lift()
  }, HOLD_FOR)
  function stop() {
    clearTimeout(timer)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', stop)
    window.removeEventListener('pointercancel', stop)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', stop)
  window.addEventListener('pointercancel', stop)
  return stop
}

const noScrolling = (event: Event) => event.preventDefault()

/**
 * Draws `element` lifted (`data-drag-lifted`, which pegboard's stylesheet raises a little) and keeps the finger's
 * moves from scrolling the page, as it now drags. Returns a function that sets it down.
 */
export function lift(element: Element): () => void {
  element.setAttribute('data-drag-lifted', '')
  // Not passive, or the browser scrolls before it asks.
  window.addEventListener('touchmove', noScrolling, { passive: false })
  return () => {
    element.removeAttribute('data-drag-lifted')
    window.removeEventListener('touchmove', noScrolling)
  }
}

/**
 * For an element the browser drags itself (`dragSource`'s): a press by a finger may only drag once it has been held
 * (`allows()`), and lifts it when it has; a mouse's or a pen's always may. Returns `allows` and `stop`, which stops
 * listening.
 */
export function holdBeforeDragging(element: HTMLElement) {
  let pressedBy: string | undefined
  let held = false
  let dragging = false
  let setDown = () => {}
  let stopWaiting = () => {}
  const settle = () => {
    setDown()
    setDown = () => {}
  }
  // Listened for only from a press to its let-go, so a page of draggables isn't asked at every pointer let go.
  const listenForLetGo = () => {
    window.addEventListener('pointerup', onLetGo)
    window.addEventListener('pointercancel', onLetGo)
  }
  const stopListeningForLetGo = () => {
    window.removeEventListener('pointerup', onLetGo)
    window.removeEventListener('pointercancel', onLetGo)
  }
  const onPress = (event: PointerEvent) => {
    pressedBy = event.pointerType
    held = false
    stopWaiting()
    if (pressedBy !== 'touch') return
    listenForLetGo()
    stopWaiting = whenHeld(event, () => {
      held = true
      setDown = lift(element)
    })
  }
  // A drag starting cancels the finger's press: it stays lifted until the drag's done.
  function onLetGo() {
    stopListeningForLetGo()
    if (!dragging) settle()
  }
  const onDragStart = () => (dragging = true)
  const onDragEnd = () => {
    dragging = false
    settle()
  }
  element.addEventListener('pointerdown', onPress)
  element.addEventListener('dragstart', onDragStart)
  element.addEventListener('dragend', onDragEnd)
  return {
    allows: () => pressedBy !== 'touch' || held,
    stop() {
      stopWaiting()
      settle()
      element.removeEventListener('pointerdown', onPress)
      element.removeEventListener('dragstart', onDragStart)
      element.removeEventListener('dragend', onDragEnd)
      stopListeningForLetGo()
    },
  }
}
