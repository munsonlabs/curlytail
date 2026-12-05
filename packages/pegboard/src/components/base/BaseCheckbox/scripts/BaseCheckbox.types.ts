import type { BaseColour, BaseSize } from '../../../../types/base'

export interface BaseCheckboxProps {
  label?: string
  description?: string
  color?: BaseColour
  size?: BaseSize
  disabled?: boolean
  required?: boolean
  name?: string
  value?: string
  ui?: { root?: string; base?: string; indicator?: string; icon?: string; wrapper?: string; label?: string; description?: string }
}
