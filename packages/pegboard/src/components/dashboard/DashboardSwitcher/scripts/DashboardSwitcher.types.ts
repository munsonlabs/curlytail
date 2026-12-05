import type { BaseAvatarProps } from '../../../base/BaseAvatar/scripts/BaseAvatar.types'
import type { BaseMenuItem } from '../../../../types/base'

/** A workspace, a team or a publication to switch to: its name, a line under it, and its logo. */
export interface DashboardSwitcherItem {
  label: string
  value?: string
  description?: string
  avatar?: BaseAvatarProps
  active?: boolean
  disabled?: boolean
}

export interface DashboardSwitcherProps {
  items: DashboardSwitcherItem[]
  actions?: BaseMenuItem[]
  collapsed?: boolean
  label?: string
  ui?: {
    root?: string
    logo?: string
    text?: string
    name?: string
    description?: string
    trailing?: string
    content?: string
    item?: string
    action?: string
  }
}
