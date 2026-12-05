import type { BaseFloating, BaseReference } from '../../../../types/base'

export interface BasePopoverProps {
  content?: BaseFloating
  reference?: BaseReference | null
  dismissible?: boolean
  modal?: boolean
  portal?: boolean
  ui?: { content?: string }
}
