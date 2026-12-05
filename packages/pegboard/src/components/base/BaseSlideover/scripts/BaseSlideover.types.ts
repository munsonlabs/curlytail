import type { BaseDialogParts, BaseScreenEdge } from '../../../../types/base'

export interface BaseSlideoverProps {
  title?: string
  description?: string
  side?: BaseScreenEdge
  inset?: boolean
  transition?: boolean
  content?: Record<string, unknown>
  overlay?: boolean
  close?: boolean
  dismissible?: boolean
  modal?: boolean
  portal?: boolean
  ui?: BaseDialogParts & { container?: string; actions?: string }
}
