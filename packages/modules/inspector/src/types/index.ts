import type { Definition } from '@curlytail/core'

export type StyleField = 'style' | 'hover' | 'pressed' | 'focus'

export type NodeField = 'props' | 'bind' | 'on' | 'bindStyle' | StyleField

export type Field = NodeField | 'if' | 'styleWhen'

export type Position = 'before' | 'after' | 'inside'

export interface Edited {
  definition: Definition
  id: string
}

export interface Place {
  parent: string
  index: number
  slot?: string
}

export type DraggedItem = {
  node?: string
  block?: string
  props?: Record<string, unknown>
}

export type FieldHints = Record<string, Record<string, string[]>>
