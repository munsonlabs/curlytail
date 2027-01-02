import type { BaseColor, BaseSize } from '../../../../types/base'

export interface BaseSpinnerProps {
  size?: BaseSize
  color?: BaseColor
  label?: string
  ui?: { root?: string; ring?: string; track?: string; arc?: string; label?: string }
}
