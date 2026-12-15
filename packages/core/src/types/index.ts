import type { Component, Ref } from 'vue'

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

export type FieldType = 'string' | 'number' | 'boolean' | 'list' | 'object' | 'action'

export interface FieldSpec {
  type: FieldType
  description?: string
}

export interface SourceSetup<Data = unknown> {
  data: Readonly<Ref<Data>>
  index: Readonly<Ref<number>>
  context: unknown
}

interface SourceBase {
  id: string
  label?: string
  fields?: Record<string, FieldSpec>
}

export interface SetupSource<Data = unknown> extends SourceBase {
  setup(setup: SourceSetup<Data>): unknown
}

export interface ComposableSource extends SourceBase {
  use(props: Record<string, unknown>, context: unknown): unknown
  as?: string
}

export type SourceSpec<Data = unknown> = SetupSource<Data> | ComposableSource

export interface KitAdditions {
  sources?: SourceSpec[]
  blocks?: Block[]
}

export interface KitOptions extends KitAdditions {
  id?: string
}

export interface Kit {
  id?: string
  sources: Record<string, SetupSource>
  blocks: Record<string, Block>
}
