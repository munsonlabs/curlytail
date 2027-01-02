import type { BaseColor, BaseFieldVariant, BaseSize } from '../../../../types/base'

export interface BaseTextareaProps {
  placeholder?: string
  rows?: number
  maxrows?: number
  autoresize?: boolean
  color?: BaseColor
  size?: BaseSize
  variant?: BaseFieldVariant
  disabled?: boolean
  autofocus?: boolean
  ui?: { root?: string; base?: string }
}
