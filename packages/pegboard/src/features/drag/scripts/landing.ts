import type { Ref } from 'vue'
import type { DropAt, DropIndicatorShape, DropPosition, IndicatorOptions, Landing } from '../../../types/drag'

/**
 * Where a drop lands, for drawing it: plain functions, so the Vue layer over them stays thin.
 */

/**
 * The line or box showing where something lands on `rect`: a line along the edge it goes before or
 * after (across a list, `axis` `y`; along a row, `x`), centred on that edge, or the box itself when
 * it goes inside. `{ kind, top, left, width, height }`, in `rect`'s coordinates.
 */
export function indicatorFor(
  rect: Pick<DOMRect, 'top' | 'left' | 'width' | 'height'>,
  position: DropPosition,
  { axis = 'y', thickness = 2 }: IndicatorOptions = {},
): DropIndicatorShape {
  const { top, left, width, height } = rect
  if (position === 'inside') return { kind: 'box', top, left, width, height }
  const after = position === 'after'
  if (axis === 'x') return { kind: 'line', top, left: (after ? left + width : left) - thickness / 2, width: thickness, height }
  return { kind: 'line', top: (after ? top + height : top) - thickness / 2, left, width, height: thickness }
}

/**
 * A drop zone's `over`, `leave` and `drop`, from where an item would land: `find(at)` works it out
 * (or nothing, where it can't), `target` holds it while a drag is over, and `drop(where, at)` gets it
 * where the item's let go: found again there, as a quick drag gets there before a frame is drawn.
 */
export function landingCallbacks<Where>({ find, drop }: Landing<Where>, target: Ref<Where | undefined>) {
  return {
    over: (at: DropAt) => (target.value = find(at)),
    leave: () => (target.value = undefined),
    drop: (at: DropAt) => {
      const where = find(at)
      if (where) drop(where, at)
    },
  }
}
