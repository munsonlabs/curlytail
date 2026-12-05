import type { BaseColour, BaseFieldParts, BaseFieldVariant, BaseSize } from '../../../../types/base'

export interface BaseInputProps {
  type?: string
  placeholder?: string
  icon?: string
  trailingIcon?: string
  color?: BaseColour
  size?: BaseSize
  variant?: BaseFieldVariant
  disabled?: boolean
  autofocus?: boolean
  ui?: BaseFieldParts
}
