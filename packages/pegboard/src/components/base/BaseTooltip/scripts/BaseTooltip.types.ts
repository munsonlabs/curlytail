import type { BaseFloating, BaseReference } from '../../../../types/base'

export interface BaseTooltipProps {
  text?: string
  kbds?: string[]
  content?: BaseFloating
  disabled?: boolean
  delayDuration?: number
  ignoreNonKeyboardFocus?: boolean
  reference?: BaseReference
  ui?: { content?: string; text?: string; kbds?: string }
}
