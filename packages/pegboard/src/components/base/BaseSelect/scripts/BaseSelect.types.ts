import type { BaseColour, BaseFieldVariant, BaseFloating, BaseSelectItems, BaseSelectParts, BaseSize } from '../../../../types/base'

export interface BaseSelectProps {
  items?: BaseSelectItems
  placeholder?: string
  icon?: string
  trailingIcon?: string
  color?: BaseColour
  size?: BaseSize
  variant?: BaseFieldVariant
  disabled?: boolean
  content?: BaseFloating
  portal?: boolean
  ui?: BaseSelectParts
}
