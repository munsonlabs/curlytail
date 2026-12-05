import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useDirection } from 'reka-ui'
import type { BaseLineSide } from '../types/base'

/** `start` and `end` as drawn: `left` and `right`, as Reka UI and vaul-vue take a side. */
export type DrawnSide<Side extends BaseLineSide | 'top' | 'bottom'> = Side extends BaseLineSide ? 'left' | 'right' : Side

/** Where a side named for the line of text is drawn: `start` on the left, `end` on the right, and right to left the other way. */
export function sideAsDrawn<Side extends BaseLineSide | 'top' | 'bottom'>(side: Side, rightToLeft: boolean): DrawnSide<Side> {
  if (side === 'start') return (rightToLeft ? 'right' : 'left') as DrawnSide<Side>
  if (side === 'end') return (rightToLeft ? 'left' : 'right') as DrawnSide<Side>
  return side as DrawnSide<Side>
}

/** `side` as it's drawn inside `BaseApp`, by its `dir`. */
export function useDrawnSide<Side extends BaseLineSide | 'top' | 'bottom'>(side: MaybeRefOrGetter<Side>) {
  const direction = useDirection()
  return computed(() => sideAsDrawn(toValue(side), direction.value === 'rtl'))
}
