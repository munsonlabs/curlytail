import type { BaseColor, BaseSize } from '../../../../types/base'

export interface BaseBadgeProps {
  label?: string
  icon?: string
  color?: BaseColor
  variant?: 'solid' | 'outline' | 'soft' | 'subtle' | 'quiet'
  size?: BaseSize
  ui?: { base?: string; label?: string; leadingIcon?: string }
}
