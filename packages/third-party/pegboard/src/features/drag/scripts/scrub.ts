import { pointerDrag } from './pointerDrag'

/** How far the pointer moves for one step. */
const STEP_PX = 6

/**
 * Dragging a row's name to change its value, as design tools do: `write(steps, { record, event })` is called
 * each time the pointer crosses another step, `steps` counted from where it started and `event` the move (for its
 * Shift or Alt). Only the first write records an undo step; the rest join it, so one undo takes the whole drag back.
 */
export function scrub(event: PointerEvent, write: (steps: number, change: { record: boolean; event: PointerEvent }) => void) {
  if (event.button !== 0) return
  event.preventDefault()
  let last = 0
  let first = true
  document.documentElement.classList.add('editor-dragging')
  pointerDrag(event, {
    move: (moved, { dx }) => {
      const steps = Math.round(dx / STEP_PX)
      if (steps === last) return
      last = steps
      write(steps, { record: first, event: moved })
      first = false
    },
    end: () => document.documentElement.classList.remove('editor-dragging'),
  })
}
