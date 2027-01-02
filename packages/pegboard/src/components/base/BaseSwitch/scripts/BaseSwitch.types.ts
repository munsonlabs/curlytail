import type { BaseColor, BaseSize } from '../../../../types/base'

export interface BaseSwitchProps {
  label?: string
  description?: string
  color?: BaseColor
  size?: BaseSize
  disabled?: boolean
  required?: boolean
  name?: string
  value?: string
  ui?: { root?: string; base?: string; thumb?: string; wrapper?: string; label?: string; description?: string }
}
