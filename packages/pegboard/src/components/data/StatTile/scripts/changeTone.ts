import type { StatTileChange } from './StatTile.types'

/** Whether a change is good news, bad news or neither: a rise is good unless `good` says it's a fall. */
export function changeTone(change: StatTileChange): 'success' | 'error' | 'neutral' {
  if (change.direction === 'flat') return 'neutral'
  return change.direction === (change.good ?? 'up') ? 'success' : 'error'
}
