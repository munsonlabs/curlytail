import type { BaseDialogParts } from '../../../../types/base'

export interface BaseModalProps {
  title?: string
  description?: string
  content?: Record<string, unknown>
  overlay?: boolean
  close?: boolean
  dismissible?: boolean
  modal?: boolean
  portal?: boolean
  ui?: BaseDialogParts
}
