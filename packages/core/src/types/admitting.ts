import type { Definition, Problem } from './widget'
import type { LayoutDefinition, LayoutProblem } from './layouts'

export interface AdmitOptions {
  definitions?: readonly Definition[]
  check?: boolean
}

export interface Admitted {
  definition: Definition
  changes: string[]
  problems: Problem[]
}

export interface AdmittedLayout {
  layout: LayoutDefinition
  changes: string[]
  problems: LayoutProblem[]
}

export interface UpdateOptions {
  dropUnknown?: boolean
}

export interface KitChange {
  widget: string
  change: string
}

export interface UpdatedDrafts {
  drafts: readonly Definition[]
  changes: KitChange[]
}
