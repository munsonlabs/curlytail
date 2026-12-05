import type { BaseOrientation } from '../../../../types/base'

/** A term and what it is. */
export interface DescriptionListItem {
  label: string
  value?: string | number
}

export interface DescriptionListProps {
  items: DescriptionListItem[]
  orientation?: BaseOrientation
  ui?: { root?: string; item?: string; label?: string; value?: string }
}
