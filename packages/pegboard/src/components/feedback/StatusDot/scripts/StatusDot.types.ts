import type { BaseColour } from '../../../../types/base'

export interface StatusDotProps {
  color?: BaseColour
  halo?: boolean
  pulse?: boolean
  label?: string
  ui?: { root?: string; labelled?: string }
}

export interface StatusDotSlots {
  default?: () => unknown
}
