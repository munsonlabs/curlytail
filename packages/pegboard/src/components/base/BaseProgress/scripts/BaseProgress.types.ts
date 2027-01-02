import type { BaseColor, BaseSize } from '../../../../types/base'

export interface BaseProgressProps {
  value?: number | null
  max?: number
  size?: BaseSize
  color?: BaseColor
  label?: string
  ui?: { root?: string; indicator?: string }
}
