import type { BaseSize } from '../../../../types/base'

export interface BaseCaptionProps {
  text?: string
  icon?: string
  as?: string
  size?: BaseSize
  ui?: { base?: string; icon?: string; text?: string }
}
