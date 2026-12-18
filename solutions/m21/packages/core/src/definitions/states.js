import { isStyleValue } from './styles.js'

export const STATES = ['hover', 'pressed', 'focus']

export const STATE_LABELS = { hover: 'Hover', pressed: 'Pressed', focus: 'Focus' }

/** Colour, depth and movement: layout stays put, so nothing around a node jumps as its state changes. */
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
]

/**
 * A node's `hover`, `pressed` and `focus` looks, for CSS to draw (`theme/styles.css`): a class for each property a
 * state changes, `w-hover-background`, and a custom property for what to, `--ws-hover-background`.
 */
export function stateStyles(node) {
  const classes = []
  const vars = {}
  for (const state of STATES)
    for (const [property, value] of Object.entries(node[state] ?? {})) {
      if (!STATE_PROPERTIES.includes(property) || !isStyleValue(value)) continue
      classes.push(`w-${state}-${property}`)
      vars[`--ws-${state}-${property}`] = value
    }
  if (classes.length) classes.push('w-stateful')
  return { classes, vars }
}
