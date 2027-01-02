import type { Ref } from 'vue'
import type { TemplateOrigin } from './template'
import type { Scheme, TokenValues } from './kit'

export interface TreeNode {
  id: string
  type: string
  props?: Record<string, unknown>
  bind?: Record<string, string>
  on?: Record<string, ActionBinding>
  if?: Test
  slot?: string
  children?: TreeNode[]
  style?: StyleValues
  bindStyle?: Record<string, string>
  hover?: StyleValues
  pressed?: StyleValues
  focus?: StyleValues
  styleWhen?: StyleRule[]
}

export type StyleValues = Record<string, string | number>

export interface StyleRule {
  if: Test
  style: StyleValues
}

export type StateValues = Record<string, boolean | number | string>

export type ConditionOp = 'equals' | 'in' | 'includes' | 'includesAny' | 'exists'

export interface Condition {
  path: string
  op: ConditionOp
  value?: unknown
}

export interface AnyTest {
  any: Test[]
}

export interface AllTest {
  all: Test[]
}

export type Test = string | Condition | AnyTest | AllTest

export type ActionBinding = string | ParsedAction

export interface ParsedAction {
  action: string
  arg?: string
}

export interface Definition {
  version: number
  id: string
  name?: string
  kind?: 'component'
  props?: Record<string, ComponentProp>
  match?: Test[]
  root: TreeNode
  vars?: TokenValues
  // Its colors are meant to look the same light or dark (an always-dark video tile): no warning that they won't follow.
  fixedColors?: boolean
  variants?: Variant[]
  fetch?: Record<string, FetchSpec>
  state?: StateValues
  requires?: string[]
  // Kept in the studio's drafts only: a publication leaves it out.
  template?: TemplateOrigin
}

export interface FetchSpec {
  url?: string
  bind?: { url: string }
  refreshSeconds?: number
  reader?: string
}

export interface Fetched {
  data: Readonly<Ref<unknown>>
  loading: Readonly<Ref<boolean>>
  failed: Readonly<Ref<boolean>>
}

export type Size = 'narrow' | 'medium' | 'wide'

export interface SizeRange {
  size: Size
  min: number
  max: number | null
}

export interface VariantRule {
  if?: Test
  size?: Size[]
  minWidth?: number
  maxWidth?: number
  scheme?: Scheme
}

type StyleOverride = Record<string, string | number | null>

export interface NodeOverride {
  hidden?: boolean
  order?: string[]
  props?: Record<string, unknown>
  bind?: Record<string, string | null>
  style?: StyleOverride
  bindStyle?: Record<string, string | null>
  hover?: StyleOverride
  pressed?: StyleOverride
  focus?: StyleOverride
  styleWhen?: StyleRule[] | null
}

export interface Variant {
  id: string
  group?: string
  when?: VariantRule
  overrides?: Record<string, NodeOverride>
  vars?: TokenValues
}

export interface Problem {
  message: string
  severity?: 'warning'
  nodeId?: string
  variant?: string
  fetch?: string
}

export type ValueReader = (path: string) => unknown

export interface MappedDefinition {
  definition: Definition
  changes: string[]
}

export interface ParsedPath {
  negate: boolean
  source: string
  keys: string[]
}

export type ComponentPropType = 'string' | 'number' | 'boolean' | 'enum' | 'object' | 'list' | 'action'

export interface ComponentProp {
  type: ComponentPropType
  default?: unknown
  // What an editor draws it with on its own: never what a use gets.
  example?: unknown
  options?: readonly string[]
  required?: boolean
  description?: string
}
