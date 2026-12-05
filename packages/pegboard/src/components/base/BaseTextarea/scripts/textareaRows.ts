interface Measured {
  scrollHeight: number
  padding: number
  lineHeight: number
}

/**
 * How many rows a growing textarea needs to show all it holds: never fewer than `rows`, never more than `maxrows` (none
 * is no limit), from its content's height when drawn at `rows` with nothing hidden.
 */
export function rowsToFit({ scrollHeight, padding, lineHeight }: Measured, rows: number, maxrows = 0): number {
  if (!lineHeight) return rows
  const needed = Math.ceil((scrollHeight - padding) / lineHeight)
  const grown = Math.max(rows, needed)
  return maxrows ? Math.min(grown, maxrows) : grown
}
