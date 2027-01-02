import type { BaseColor } from '../../../../types/base'

export interface StatusCardProps {
  name?: string
  title?: string
  detail?: string
  color?: BaseColor
  halo?: boolean
  as?: string
  loading?: boolean
  ui?: { root?: string; name?: string; aside?: string; title?: string; detail?: string; actions?: string }
}

export interface StatusCardSlots {
  aside?: () => unknown
  detail?: () => unknown
  actions?: () => unknown
}
