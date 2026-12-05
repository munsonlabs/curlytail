import type { BaseColour, BaseFieldVariant, BaseOrientation, BaseSize } from '../../../../types/base'

export interface BaseInputNumberProps {
  placeholder?: string
  min?: number
  max?: number
  step?: number
  orientation?: BaseOrientation
  increment?: boolean
  decrement?: boolean
  color?: BaseColour
  size?: BaseSize
  variant?: BaseFieldVariant
  disabled?: boolean
  ui?: { root?: string; base?: string; increment?: string; decrement?: string }
}
