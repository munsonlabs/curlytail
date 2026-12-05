import type { BaseSize } from '../../../../types/base'

export interface BaseKbdProps {
  value: string
  size?: BaseSize
  variant?: 'outline' | 'soft' | 'tint'
}
