const MOVES: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }

/**
 * Which row a key moves the focus to, in a list of `count` from `index`: the arrows one up or down (stopping at the
 * ends), Home and End the first and last. Undefined for any other key.
 */
export function rowAfterKey(key: string, index: number, count: number): number | undefined {
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  if (!(key in MOVES)) return undefined
  return Math.min(Math.max(index + MOVES[key], 0), count - 1)
}
