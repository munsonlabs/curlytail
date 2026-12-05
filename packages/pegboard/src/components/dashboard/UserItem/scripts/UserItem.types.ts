import type { BaseMenuItems } from '../../../../types/base'
import type { BaseAvatarProps } from '../../../base/BaseAvatar/scripts/BaseAvatar.types'

export interface UserItemProps {
  name: string
  description?: string
  avatar?: BaseAvatarProps
  size?: 'sm' | 'md' | 'lg'
  collapsed?: boolean
  items?: BaseMenuItems
  ui?: { root?: string; avatar?: string; text?: string; name?: string; description?: string; trailing?: string }
}
