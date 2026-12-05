import type { BaseOrientation, BaseSize } from '../../../../types/base'

export interface BaseFormFieldProps {
  label?: string
  description?: string
  icon?: string
  hint?: string
  help?: string
  error?: string | boolean
  required?: boolean
  size?: BaseSize
  orientation?: BaseOrientation
  ui?: {
    root?: string
    wrapper?: string
    icon?: string
    labelWrapper?: string
    label?: string
    hint?: string
    description?: string
    container?: string
    error?: string
    help?: string
  }
}
