import type { BaseColor, BaseDialogParts } from '../../../../types/base'

export interface EditorModalProps {
  title: string
  description?: string
  confirm?: string
  confirmIcon?: string
  confirmColor?: BaseColor
  cancel?: string
  busy?: boolean
  disabled?: boolean
  ui?: BaseDialogParts & { form?: string; actions?: string }
}
