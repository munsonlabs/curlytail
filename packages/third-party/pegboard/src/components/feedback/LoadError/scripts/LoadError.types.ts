import type { BaseAction } from '../../../../types/base'

export interface LoadErrorProps {
  title?: string
  description?: string
  icon?: string
  retry?: () => unknown
  actions?: BaseAction[]
}
