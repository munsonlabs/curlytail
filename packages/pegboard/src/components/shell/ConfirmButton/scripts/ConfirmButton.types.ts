import type { BaseColour } from '../../../../types/base'

export interface ConfirmButtonProps {
  label: string
  question?: string
  icon?: string
  color?: BaseColour
  wait?: number
}
