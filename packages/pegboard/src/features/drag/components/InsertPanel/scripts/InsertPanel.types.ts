import type { DragItem } from '../../../../../types/drag'

/** One thing an insert panel offers: `key` tells it from the others in its group when labels repeat. */
export interface InsertItem {
  key?: string
  label: string
  icon?: string
  description?: string
  keywords?: string[]
  drag?: DragItem
}

export interface InsertGroup<Item extends InsertItem = InsertItem> {
  label: string
  hint?: string
  items: Item[]
}

/** Classes for `InsertPanel`'s parts, by their `data-slot`s. */
export interface InsertPanelUi {
  root?: string
  unavailable?: string
  search?: string
  note?: string
  group?: string
  groupLabel?: string
  groupHint?: string
  items?: string
  item?: string
  itemIcon?: string
  itemLabel?: string
  empty?: string
}

export interface InsertPanelProps<Item extends InsertItem = InsertItem> {
  groups: InsertGroup<Item>[]
  note?: string
  unavailable?: string
  searchable?: boolean
  searchPlaceholder?: string
  ui?: InsertPanelUi
}
