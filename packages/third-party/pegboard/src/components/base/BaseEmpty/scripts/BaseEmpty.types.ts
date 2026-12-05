import type { BaseAction, BaseSize } from '../../../../types/base'

export interface BaseEmptyProps {
  icon?: string
  title?: string
  description?: string
  actions?: BaseAction[]
  variant?: 'solid' | 'outline' | 'soft' | 'subtle' | 'none'
  size?: BaseSize
  ui?: {
    root?: string
    header?: string
    avatar?: string
    icon?: string
    title?: string
    description?: string
    body?: string
    actions?: string
    footer?: string
  }
}
