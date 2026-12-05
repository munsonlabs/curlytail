import type { BaseDialogParts, BaseScreenEdge } from '../../../../types/base'

export interface BaseDrawerProps {
  title?: string
  description?: string
  side?: BaseScreenEdge
  transition?: boolean
  content?: Record<string, unknown>
  snapPoints?: (number | string)[]
  overlay?: boolean
  handle?: boolean
  close?: boolean
  dismissible?: boolean
  modal?: boolean
  portal?: boolean
  ui?: BaseDialogParts & { handle?: string; container?: string; actions?: string }
}
