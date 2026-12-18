import { SIZES } from '@curlytail/core/editing'
import { MAX_WIDTH, MIN_WIDTH } from './options'

const SNAP_WITHIN = 12

// Where one widget size gives way to the next (300px, 500px): a width snapped there is where a variant starts applying.
export const SIZE_EDGES = SIZES.flatMap((size) => (size.min > 0 ? [size.min] : []))

// Whole pixels, within how far a frame drags, onto a width it snaps to when it comes within a few of one.
export function resizedWidth(width: number, snaps: readonly number[]): number {
  const kept = Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width)))
  return snaps.find((snap) => Math.abs(snap - kept) <= SNAP_WITHIN) ?? kept
}
