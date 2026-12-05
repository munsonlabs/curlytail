import type { BaseColour } from '../../../../types/base'

/** A command in a palette. */
export interface BasePaletteItem {
  label?: string
  suffix?: string
  description?: string
  icon?: string
  chip?: { color?: BaseColour }
  kbds?: string[]
  active?: boolean
  disabled?: boolean
  onSelect?: (event?: Event) => unknown
  [key: string]: unknown
}

export interface BasePaletteGroup {
  id: string
  label?: string
  items?: BasePaletteItem[]
  [key: string]: unknown
}

/** A command palette's parts, for `ui`'s classes. */
export interface BasePaletteParts {
  root?: string
  input?: string
  content?: string
  viewport?: string
  group?: string
  label?: string
  empty?: string
  item?: string
  itemLeadingIcon?: string
  itemWrapper?: string
  itemLabel?: string
  itemLabelBase?: string
  itemLabelSuffix?: string
  itemLeadingChip?: string
  itemDescription?: string
  itemTrailing?: string
  itemTrailingKbds?: string
  itemTrailingIcon?: string
  footer?: string
}

export interface BaseCommandPaletteProps {
  groups?: BasePaletteGroup[]
  placeholder?: string
  icon?: string
  autofocus?: boolean
  limit?: number
  empty?: string
  label?: string
  ui?: BasePaletteParts
}
