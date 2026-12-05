import type { BaseColour, BaseOrientation, BaseSize } from '../../../../types/base'

export interface BaseSliderProps {
  min?: number
  max?: number
  step?: number
  color?: BaseColour
  size?: BaseSize
  disabled?: boolean
  orientation?: BaseOrientation
  ui?: { root?: string; track?: string; range?: string; thumb?: string }
}
