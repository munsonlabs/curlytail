import type { BaseColour, BaseFieldVariant, BaseSize } from '../../../../types/base'

export interface BaseTextareaProps {
  placeholder?: string
  rows?: number
  maxrows?: number
  autoresize?: boolean
  color?: BaseColour
  size?: BaseSize
  variant?: BaseFieldVariant
  disabled?: boolean
  autofocus?: boolean
  ui?: { root?: string; base?: string }
}
