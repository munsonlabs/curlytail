import type { BaseColour, BaseSize } from '../../../../types/base'

export interface BaseBadgeProps {
  label?: string
  icon?: string
  color?: BaseColour
  variant?: 'solid' | 'outline' | 'soft' | 'subtle' | 'quiet'
  size?: BaseSize
  ui?: { base?: string; label?: string; leadingIcon?: string }
}
