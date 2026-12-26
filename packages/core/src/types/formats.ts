import type { Definition } from './widget'
import type { LayoutDefinition } from './layouts'

export interface StepChange {
  upgrade: (value: any) => any
  describe: string
}

export interface Step {
  from: number
  to: number
  changes: StepChange[]
}

export interface Upgraded<Value> {
  value: Value
  changes: string[]
  problem?: string
}

export interface ReadOptions {
  to?: number
}

export interface ReadDefinition {
  definition: Definition
  changes: string[]
  problem?: string
}

export interface Formats {
  definition: { read: number; write: number }
  layout: { read: number; write: number }
  features: readonly string[]
}

export type FeatureKind = 'definition' | 'layout'

export type Feature =
  | { id: string; kind: 'definition'; describe: string; usedBy: (definition: Definition) => boolean }
  | { id: string; kind: 'layout'; describe: string; usedBy: (layout: LayoutDefinition) => boolean }

export type DefinitionOf<Kind extends FeatureKind> = Kind extends 'layout' ? LayoutDefinition : Definition
