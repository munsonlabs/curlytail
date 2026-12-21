import type { BaseColour } from '../../../../types/base'

export interface ConfirmButtonProps {
  label: string
  question?: string
  icon?: string
  iconOnly?: boolean
  tooltip?: string
  askingTooltip?: string
  color?: BaseColour
  wait?: number
}
