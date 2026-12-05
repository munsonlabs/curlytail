import type { BaseAlign, BaseSize } from '../../../../types/base'

/** What tells one row from another: its value at `rowKey`, or what a function makes of it. */
export type DataTableKey = string | number

/** A column: the key of the value it shows, its heading, and how it's laid out. */
export interface DataTableColumn {
  key: string
  label: string
  sortable?: boolean
  align?: BaseAlign
  width?: string
  sticky?: boolean
}

export type DataTableSortDirection = 'ascending' | 'descending'

/** The column a table is sorted by, and which way: `undefined` while it's in the order it was given. */
export interface DataTableSort {
  key: string
  direction: DataTableSortDirection
}

export interface DataTableProps<Row> {
  items: Row[]
  columns: DataTableColumn[]
  rowKey?: string | ((row: Row) => DataTableKey)
  rowLabel?: (row: Row) => string
  caption?: string
  selectable?: boolean
  expandable?: boolean
  clickable?: boolean
  manualSort?: boolean
  loading?: boolean
  loadingRows?: number
  empty?: string
  size?: BaseSize
  variant?: 'outline' | 'none'
  ui?: {
    root?: string
    table?: string
    caption?: string
    head?: string
    headCell?: string
    sortButton?: string
    body?: string
    row?: string
    cell?: string
    expandedRow?: string
    empty?: string
  }
}
