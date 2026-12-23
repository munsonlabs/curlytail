import type { Definition, StyleValues, Test } from './widget'
import type { TemplateOrigin } from './template'

export type Breakpoint = 'sm' | 'md' | 'lg'

export type ByBreakpoint = Partial<Record<Breakpoint, number>>

export interface Screen {
  id: 'phone' | 'tablet' | 'desktop'
  breakpoint: Breakpoint
  label: string
  min: number
  preview: number
}

export interface FillWidget {
  widget: string
  variant?: string
  only?: boolean
}

export interface SlotFill {
  take?: number
  where?: Test[]
  widgets?: FillWidget[]
}

export interface LayoutSlot {
  id: string
  span?: ByBreakpoint
  rows?: ByBreakpoint
  fill?: SlotFill
  pin?: string
  widget?: string
  variant?: string
  hidden?: boolean
}

export interface LayoutSection {
  id?: string
  repeat?: boolean | number
  stack?: boolean
  style?: StyleValues
  slots: LayoutSlot[]
}

export interface LayoutDefinition {
  version: number
  id: string
  kind?: 'layout'
  name?: string
  columns?: number
  match?: Test[]
  sections: LayoutSection[]
  widths?: Record<string, 'full'>
  variants?: LayoutVariant[]
  requires?: string[]
  // Kept in the studio's layouts only: a publication leaves it out.
  template?: TemplateOrigin<LayoutDefinition>
}

export type SlotOverride = Partial<Omit<LayoutSlot, 'id'>>

export interface SectionOverride {
  style?: StyleValues
}

export interface LayoutVariant {
  id: string
  label?: string
  when?: { if?: Test }
  overrides?: Record<string, SlotOverride | SectionOverride>
  order?: string[]
}

export interface ResolvedLayout {
  layout: LayoutDefinition
  variant: string
}

export interface LayoutProblem {
  message: string
  severity?: 'warning'
  variant?: string
  slot?: string
  section?: number
}

export interface LayoutCheckOptions {
  definitions?: readonly Pick<Definition, 'id'>[]
}

export interface Placement<Item = unknown> {
  slot: LayoutSlot
  items: Item[]
  section: number
  pass?: number
  part?: number
  full?: boolean
}

export interface Band<Item = unknown> {
  section: number
  pass?: number
  style?: StyleValues
  cells: Placement<Item>[]
}

export type ItemReader = (item: unknown) => (path: string) => unknown

export type PlacingWidget = Pick<Definition, 'id' | 'match'> & Partial<Pick<Definition, 'kind' | 'variants'>>

export interface PlaceOptions {
  showEmpty?: boolean
  definitions?: readonly PlacingWidget[]
  readItem?: ItemReader
}
