import type { BaseColour, BaseFieldVariant, BaseFloating, BaseSelectItems, BaseSelectParts, BaseSize } from '../../../../types/base'

/** When a combobox offers what's typed as an option of its own: `empty`, when nothing matches; `always`, when none is it. */
export interface BaseCreateItem {
  position?: 'top' | 'bottom'
  when?: 'empty' | 'always'
}

export interface BaseComboboxProps {
  items?: BaseSelectItems
  placeholder?: string
  icon?: string
  trailingIcon?: string
  color?: BaseColour
  size?: BaseSize
  variant?: BaseFieldVariant
  disabled?: boolean
  multiple?: boolean
  createItem?: boolean | 'always' | BaseCreateItem
  searchInput?: boolean | { placeholder?: string }
  empty?: string
  content?: BaseFloating
  portal?: boolean
  ui?: BaseSelectParts & { focusScope?: string; input?: string; empty?: string }
}
