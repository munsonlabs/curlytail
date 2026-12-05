import { pointerDrag } from '../../../../drag/scripts/pointerDrag'
import { isRightToLeft } from '../../../../../utils/direction'
import type { SwipeAxis } from './DockSheet.types'

/** How far, in px, a finger goes sideways for a swipe to move to another panel. */
const SWIPE_DISTANCE = 48
/** How far, in px, a finger moves before which way it's going is decided. */
const DECIDE_AFTER = 10
/** How much more sideways than up or down a gesture is, to count as sideways: a diagonal is the drawer's. */
const SIDEWAYS_BY = 1.5

/**
 * Which way a gesture is going, once it has come `decideAfter` px: `sideways`, or `upright` (the drawer's, as is a
 * diagonal); nothing until then.
 */
export function gestureAxis(dx: number, dy: number, { decideAfter = DECIDE_AFTER }: { decideAfter?: number } = {}): SwipeAxis | undefined {
  if (Math.hypot(dx, dy) < decideAfter) return undefined
  return Math.abs(dx) > Math.abs(dy) * SIDEWAYS_BY ? 'sideways' : 'upright'
}

/**
 * Where a sideways swipe that ended `dx`, `dy` from where it began goes through the panels: 1 to the next (swiped to the
 * left, as a page is turned), -1 to the one before, 0 for one too short, or too upright, to count.
 */
export function swipeStep(dx: number, dy: number, { distance = SWIPE_DISTANCE }: { distance?: number } = {}): -1 | 0 | 1 {
  if (Math.abs(dx) < distance || Math.abs(dx) <= Math.abs(dy) * SIDEWAYS_BY) return 0
  return dx < 0 ? 1 : -1
}

export function panelAlong(panels: { id: string }[], id: string, step: number): string | undefined {
  const at = panels.findIndex((panel) => panel.id === id)
  if (at < 0) return undefined
  return panels[at + step]?.id
}

/**
 * Whether a gesture from `target` is its own rather than a swipe between panels: it's on a field or a slider, or on
 * something between it and `within` that scrolls sideways.
 */
export function keepsItsOwnSwipe(target: Element | null, within: Element): boolean {
  for (let element: Element | null = target; element && element !== within; element = element.parentElement) {
    if (element.matches('input, textarea, select, [contenteditable="true"], [role="slider"]')) return true
    if (scrollsSideways(element)) return true
  }
  return false
}

function scrollsSideways(element: Element) {
  if (element.scrollWidth <= element.clientWidth) return false
  const { overflowX } = getComputedStyle(element)
  return overflowX === 'auto' || overflowX === 'scroll'
}

/**
 * Follows a finger from its `pointerdown` on a sheet: if it goes sideways far enough, `go(step)` is called with 1 for
 * the next panel or -1 for the one before, swiped the other way right to left. Up and down is left to the drawer, and a
 * mouse to its clicks.
 */
export function followSwipe(event: PointerEvent, go: (step: 1 | -1) => void) {
  if (event.pointerType === 'mouse' || !event.isPrimary) return
  if (keepsItsOwnSwipe(event.target as Element, event.currentTarget as Element)) return
  const along = isRightToLeft(event.currentTarget as Element) ? -1 : 1
  let axis: SwipeAxis | undefined
  pointerDrag(event, {
    move: (_, { dx, dy }) => (axis ??= gestureAxis(dx, dy)),
    end: (end, { dx, dy }) => {
      if (axis !== 'sideways' || end.type !== 'pointerup') return
      const step = swipeStep(dx * along, dy)
      if (step) go(step)
    },
  })
}
