import type { BaseColour, BaseSize } from '../../../../types/base'

export interface BaseProgressProps {
  value?: number | null
  max?: number
  size?: BaseSize
  color?: BaseColour
  label?: string
  ui?: { root?: string; indicator?: string }
}
