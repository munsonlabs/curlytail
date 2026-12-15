import type { Component } from 'vue'

export interface TreeNode {
  id: string
  type: string
  props?: Record<string, unknown>
  bind?: Record<string, string>
  children?: TreeNode[]
}

export interface Definition {
  id: string
  root: TreeNode
}

export type Values = Record<string, unknown>

export interface ParsedPath {
  negate: boolean
  source: string
  keys: string[]
}

export interface PropSpec {
  type: 'string' | 'number' | 'boolean' | 'enum'
  default: unknown
  options?: readonly string[]
}

export interface BlockSpec {
  type: string
  container: boolean
  clickable?: boolean
  props: Record<string, PropSpec>
}

export interface Block extends BlockSpec {
  component: Component
}
