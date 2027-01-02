import type { BaseAction, BaseColor } from '../../../../types/base'

export interface BaseAlertProps {
  title?: string
  description?: string
  icon?: string
  color?: BaseColor
  variant?: 'solid' | 'outline' | 'soft' | 'subtle'
  actions?: BaseAction[]
  ui?: { root?: string; icon?: string; wrapper?: string; title?: string; description?: string; actions?: string }
}
