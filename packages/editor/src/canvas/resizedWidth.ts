import { MAX_WIDTH, MIN_WIDTH } from './options'

const SNAP_WITHIN = 8

// Whole pixels, within how far a frame drags, onto a width it snaps to when it comes within a few of one.
export function resizedWidth(width: number, snaps: readonly number[]): number {
  const kept = Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width)))
  return snaps.find((snap) => Math.abs(snap - kept) <= SNAP_WITHIN) ?? kept
}
