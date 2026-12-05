import type { BaseOrientation } from '../../../../types/base'

export interface BaseSeparatorProps {
  orientation?: BaseOrientation
  label?: string
  icon?: string
  decorative?: boolean
  ui?: { root?: string; border?: string; container?: string; label?: string; icon?: string }
}
