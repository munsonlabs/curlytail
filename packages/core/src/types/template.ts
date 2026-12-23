import type { Definition, Problem } from './widget'
import type { TokenValues } from './kit'
import type { LayoutDefinition, LayoutProblem } from './layouts'

export interface TemplateOrigin<Item = Definition> {
  // The template's widget or layout's id, and a fingerprint of it as it was copied.
  id: string
  fingerprint: string
  // The copy as it was made, which tells a copy edited since from one left as it was.
  base: Item
}

export type Templated = Definition | LayoutDefinition

export type TemplateUpdate<Item extends Templated = Definition> = { gone: true } | { gone: false; now: Item; edited: boolean }

export type TemplateSide = 'template' | 'library'

export interface TemplateChange {
  kind: 'added' | 'removed' | 'moved' | 'changed'
  node?: string
  variant?: string
  field?: string
  says: string
}

export interface TemplateClash {
  id: string
  kind: 'removed' | 'moved' | 'changed'
  node?: string
  variant?: string
  field?: string
  says: string
  template: string
  library: string
}

export interface TemplateComparison {
  template: TemplateChange[]
  library: TemplateChange[]
  clashes: TemplateClash[]
}

export interface TemplateMerge {
  definition: Definition
  unpicked: TemplateClash[]
  errors: Problem[]
}

export interface LayoutTemplateMerge {
  layout: LayoutDefinition
  unpicked: TemplateClash[]
  errors: LayoutProblem[]
}

// The template's look as a library last took it: each token's value, by its CSS name.
export interface LookOrigin {
  base: TokenValues
}

// A token the template has changed since: its value then and now, and the library's own where it set one.
export interface TokenUpdate {
  token: string
  was?: string
  now?: string
  library?: string
}
