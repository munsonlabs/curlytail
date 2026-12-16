import type { TreeNode } from '../types'
import { isStyleValue } from './styles'

export const STATES = ['hover', 'pressed', 'focus'] as const

export type StateName = (typeof STATES)[number]

export const STATE_LABELS: Readonly<Record<StateName, string>> = { hover: 'Hover', pressed: 'Pressed', focus: 'Focus' }

// Colour, depth and movement: layout stays put, so nothing around a node jumps as it changes.
export const STATE_PROPERTIES = [
  'color',
  'background',
  'background-color',
  'border-color',
  'box-shadow',
  'opacity',
  'transform',
  'scale',
  'translate',
  'filter',
  'text-decoration',
  'outline',
] as const

export const isStateProperty = (property: string): boolean => (STATE_PROPERTIES as readonly string[]).includes(property)

export interface StateStyles {
  classes: string[]
  vars: Record<string, string | number>
}

// Drawn by CSS (styles.css), not by watching the pointer: a class says which properties a state changes, a custom property to what.
export function stateStyles(node: TreeNode): StateStyles {
  const classes: string[] = []
  const vars: Record<string, string | number> = {}
  for (const state of STATES)
    for (const [property, value] of Object.entries(node[state] ?? {})) {
      if (!isStateProperty(property) || !isStyleValue(value)) continue
      classes.push(`w-${state}-${property}`)
      vars[`--ws-${state}-${property}`] = value
    }
  if (classes.length) classes.push('w-stateful')
  return { classes, vars }
}
