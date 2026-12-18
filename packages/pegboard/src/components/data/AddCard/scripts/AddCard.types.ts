import type { BaseLinkTo } from '../../../../types/base'

export interface AddCardProps {
  label: string
  description?: string
  icon?: string
  to?: BaseLinkTo
  ui?: { root?: string; icon?: string; label?: string; description?: string }
}
