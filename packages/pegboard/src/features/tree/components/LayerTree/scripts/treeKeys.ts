/**
 * What a key does in a tree, as a file browser's does: plain, so the component only carries it out.
 */

import type { TreeId, TreeRow, TreeStep } from '../../../../../types/tree'
import type { TreeKeyAction } from './LayerTree.types'

const MOVES: Record<string, TreeStep> = { ArrowUp: 'up', ArrowDown: 'down', ArrowRight: 'in', ArrowLeft: 'out' }

/**
 * What `event` does to the tree, on the row `id` (the one with the focus): `{ select }` another row, `{ expand }` or
 * `{ collapse }` one, `{ move }` it (with Alt: `up`, `down`, `in` or `out`), or nothing.
 * Up and down step through the rows shown; right opens a row, then steps into it; left closes it, then steps out.
 * Right and left are as read left to right: a tree laid out right to left gives the key it's read as (`keyAlongText`).
 */
export function keyAction(
  rows: TreeRow[],
  id: TreeId,
  { key, altKey, metaKey, ctrlKey }: { key: string; altKey?: boolean; metaKey?: boolean; ctrlKey?: boolean },
): TreeKeyAction | undefined {
  if (metaKey || ctrlKey) return undefined
  const at = rows.findIndex((row) => row.id === id)
  const row = rows[at]
  if (!row) return undefined
  if (altKey) return MOVES[key] ? { move: MOVES[key] } : undefined
  if (key === 'ArrowDown') return rows[at + 1] && { select: rows[at + 1].id }
  if (key === 'ArrowUp') return rows[at - 1] && { select: rows[at - 1].id }
  if (key === 'Home') return { select: rows[0].id }
  if (key === 'End') return { select: rows[rows.length - 1].id }
  if (key === 'ArrowRight') {
    if (row.childCount && !row.expanded) return { expand: id }
    return row.expanded ? { select: rows[at + 1].id } : undefined
  }
  if (key === 'ArrowLeft') {
    if (row.expanded) return { collapse: id }
    return row.parent === null ? undefined : { select: row.parent }
  }
  return undefined
}
