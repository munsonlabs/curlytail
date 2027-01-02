import { MOVE_MESSAGE, type MoveMessage, type PointedAt } from '@curlytail/sdk/api'
import { type Picked, nodeAt, pointAt } from './pointing'

const MOVING = 'curlytail-moving'

export const MOVING_STYLE = `.${MOVING} { opacity: 0.35; pointer-events: none; }`
// How far a press goes before it's a move, so a click still picks.
const START_AFTER = 6

interface Pressed {
  x: number
  y: number
  from: Picked
  element: HTMLElement
}

// The studio decides where it goes: the page only says, and changes nothing itself.
export function followMoves(library: string, parent: Window, picking: () => boolean) {
  let pressed: Pressed | undefined
  let moving = false
  let moved = false

  function tell(phase: MoveMessage['phase'], to?: PointedAt) {
    if (pressed) parent.postMessage({ type: MOVE_MESSAGE, library, phase, from: pressed.from, ...(to && { to }) }, '*')
  }
  function end() {
    pressed?.element.classList.remove(MOVING)
    pressed = undefined
    moving = false
  }
  function down(event: PointerEvent) {
    moved = false
    const found = picking() && event.button === 0 ? nodeAt(event.target) : undefined
    if (!found) return
    event.preventDefault()
    pressed = { x: event.clientX, y: event.clientY, from: found.picked, element: found.element }
  }
  function move(event: PointerEvent) {
    if (!pressed) return
    // Let go outside the page, which never heard it: the move ends there.
    if (!event.buttons) return cancel()
    if (!moving && Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < START_AFTER) return
    if (!moving) {
      moving = true
      pressed.element.classList.add(MOVING)
      tell('start')
    }
    tell('over', pointAt(event.clientX, event.clientY))
  }
  function up(event: PointerEvent) {
    if (moving) {
      tell('drop', pointAt(event.clientX, event.clientY))
      moved = true
    }
    end()
  }
  function cancel() {
    if (moving) tell('cancel')
    end()
  }
  const escape = (event: KeyboardEvent) => event.key === 'Escape' && cancel()

  addEventListener('pointerdown', down, true)
  addEventListener('pointermove', move, true)
  addEventListener('pointerup', up, true)
  addEventListener('pointercancel', cancel, true)
  addEventListener('keydown', escape)
  return {
    // Whether a move just ended, so the click its release makes doesn't pick too: asked once.
    justMoved() {
      const was = moved
      moved = false
      return was
    },
    stop() {
      cancel()
      removeEventListener('pointerdown', down, true)
      removeEventListener('pointermove', move, true)
      removeEventListener('pointerup', up, true)
      removeEventListener('pointercancel', cancel, true)
      removeEventListener('keydown', escape)
    },
  }
}
