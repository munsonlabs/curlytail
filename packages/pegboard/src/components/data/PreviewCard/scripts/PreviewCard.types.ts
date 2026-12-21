import type { BaseLinkTo } from '../../../../types/base'

export interface PreviewCardProps {
  title?: string
  description?: string
  to?: BaseLinkTo
  plain?: boolean
  width?: number
  scale?: number
  as?: string
  ui?: {
    root?: string
    stage?: string
    preview?: string
    foot?: string
    names?: string
    title?: string
    description?: string
    status?: string
    actions?: string
    menu?: string
  }
}

export interface PreviewCardSlots {
  default?: () => unknown
  stage?: () => unknown
  title?: () => unknown
  description?: () => unknown
  status?: () => unknown
  actions?: () => unknown
  menu?: () => unknown
}
