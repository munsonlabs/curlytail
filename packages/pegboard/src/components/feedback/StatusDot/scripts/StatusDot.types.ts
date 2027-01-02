import type { BaseColor } from '../../../../types/base'

export interface StatusDotProps {
  color?: BaseColor
  halo?: boolean
  pulse?: boolean
  label?: string
  ui?: { root?: string; labelled?: string }
}

export interface StatusDotSlots {
  default?: () => unknown
}
