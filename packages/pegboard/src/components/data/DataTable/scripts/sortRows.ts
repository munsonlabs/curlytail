import type { DataTableSort } from './DataTable.types'

const valueAt = (row: unknown, key: string) => (row as Record<string, unknown>)[key]
const isMissing = (value: unknown) => value === undefined || value === null || value === ''

/** Two values in order: numbers and dates by size, booleans false first, anything else as words, `item 2` before `item 10`. */
function compareValues(first: unknown, second: unknown): number {
  if (typeof first === 'number' && typeof second === 'number') return first - second
  if (first instanceof Date && second instanceof Date) return first.getTime() - second.getTime()
  if (typeof first === 'boolean' && typeof second === 'boolean') return Number(first) - Number(second)
  return String(first).localeCompare(String(second), undefined, { numeric: true, sensitivity: 'base' })
}

/**
 * The rows in the order `sort` says, as a new list: by their values at its `key`, `ascending` or `descending`, rows
 * with no value last either way, and rows with the same value in the order they came. No `sort`, and they're as given.
 */
export function sortRows<Row>(rows: readonly Row[], sort: DataTableSort | undefined): Row[] {
  if (!sort) return [...rows]
  const way = sort.direction === 'descending' ? -1 : 1
  return [...rows].sort((first, second) => {
    const [firstValue, secondValue] = [valueAt(first, sort.key), valueAt(second, sort.key)]
    if (isMissing(firstValue) || isMissing(secondValue)) return Number(isMissing(firstValue)) - Number(isMissing(secondValue))
    return compareValues(firstValue, secondValue) * way
  })
}

/** The sort after a click on a column's heading: ascending, then descending, then as given. */
export function nextSort(sort: DataTableSort | undefined, key: string): DataTableSort | undefined {
  if (sort?.key !== key) return { key, direction: 'ascending' }
  return sort.direction === 'ascending' ? { key, direction: 'descending' } : undefined
}
