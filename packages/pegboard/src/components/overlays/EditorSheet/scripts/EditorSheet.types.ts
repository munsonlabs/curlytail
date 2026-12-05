import type { BaseDialogParts } from '../../../../types/base'

export interface EditorSheetProps {
  title: string
  description?: string
  modal?: boolean
  dismissible?: boolean
  height?: string
  expands?: boolean
  ui?: BaseDialogParts & { handle?: string; container?: string; actions?: string }
}
