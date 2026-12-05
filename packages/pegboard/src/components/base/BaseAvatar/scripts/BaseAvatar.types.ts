import type { BaseSize } from '../../../../types/base'

export interface BaseAvatarProps {
  src?: string
  alt?: string
  text?: string
  icon?: string
  size?: BaseSize
  ui?: { root?: string; image?: string; fallback?: string; icon?: string }
}

export interface BaseAvatarGroupProps {
  items: BaseAvatarProps[]
  max?: number
  size?: BaseSize
  ui?: { root?: string; item?: string; more?: string }
}
