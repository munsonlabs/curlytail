import type { BaseColour } from '../../../../types/base'

export interface StatusRowProps {
  title: string
  color?: BaseColour
  badge?: string
  detail?: string
  note?: string
  error?: string
  as?: string
  ui?: {
    root?: string
    dot?: string
    body?: string
    title?: string
    badge?: string
    detail?: string
    note?: string
    error?: string
    actions?: string
  }
}
