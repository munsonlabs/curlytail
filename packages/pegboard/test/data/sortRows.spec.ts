import { describe, expect, it } from 'vite-plus/test'
import { sortRows } from '@/components/data/DataTable/scripts/sortRows'

const ROWS = [
  { name: 'item 10', readers: 5, published: new Date('2026-03-01'), live: true },
  { name: 'Item 2', readers: 120, published: new Date('2026-01-01'), live: false },
  { name: 'apple', readers: undefined, published: new Date('2026-02-01'), live: true },
  { name: 'Banana', readers: 40, published: undefined, live: false },
]
const names = (rows: typeof ROWS) => rows.map((row) => row.name)

describe('sortRows', () => {
  it('leaves the rows as given, in a new list, with no sort', () => {
    const sorted = sortRows(ROWS, undefined)
    expect(names(sorted)).toEqual(names(ROWS))
    expect(sorted).not.toBe(ROWS)
  })

  it('sorts words as a person reads them: any case, numbers by size', () => {
    expect(names(sortRows(ROWS, { key: 'name', direction: 'ascending' }))).toEqual(['apple', 'Banana', 'Item 2', 'item 10'])
    expect(names(sortRows(ROWS, { key: 'name', direction: 'descending' }))).toEqual(['item 10', 'Item 2', 'Banana', 'apple'])
  })

  it('sorts numbers and dates by size, rows with no value last either way', () => {
    expect(names(sortRows(ROWS, { key: 'readers', direction: 'ascending' }))).toEqual(['item 10', 'Banana', 'Item 2', 'apple'])
    expect(names(sortRows(ROWS, { key: 'readers', direction: 'descending' }))).toEqual(['Item 2', 'Banana', 'item 10', 'apple'])
    expect(names(sortRows(ROWS, { key: 'published', direction: 'descending' }))).toEqual(['item 10', 'apple', 'Item 2', 'Banana'])
  })

  it('keeps rows with the same value in the order they came', () => {
    expect(names(sortRows(ROWS, { key: 'live', direction: 'ascending' }))).toEqual(['Item 2', 'Banana', 'item 10', 'apple'])
  })

  it('leaves the list it was given alone', () => {
    const before = names(ROWS)
    sortRows(ROWS, { key: 'name', direction: 'ascending' })
    expect(names(ROWS)).toEqual(before)
  })
})
