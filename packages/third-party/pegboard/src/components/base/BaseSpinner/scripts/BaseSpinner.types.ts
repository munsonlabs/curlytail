import type { BaseColour, BaseSize } from '../../../../types/base'

export interface BaseSpinnerProps {
  size?: BaseSize
  color?: BaseColour
  label?: string
  ui?: { root?: string; ring?: string; track?: string; arc?: string; label?: string }
}
