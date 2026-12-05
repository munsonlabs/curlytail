import type { BaseColour, BaseLinkTo, BaseSize } from '../../../../types/base'

export type BaseButtonVariant = 'solid' | 'outline' | 'soft' | 'subtle' | 'ghost' | 'link'

export interface BaseButtonProps {
  label?: string
  icon?: string
  trailingIcon?: string
  color?: BaseColour
  variant?: BaseButtonVariant
  size?: BaseSize
  square?: boolean
  block?: boolean
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  to?: BaseLinkTo
  href?: string
  target?: string
  ui?: { base?: string; label?: string; leadingIcon?: string; trailingIcon?: string }
}
