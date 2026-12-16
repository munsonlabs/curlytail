import type { StyleValues, Test, TreeNode } from '../types'
import { isRecord } from './isRecord'

// A backslash too: a CSS escape can spell url( where this can't see it, and no style a widget needs has one.
const LOADS_SOMETHING = /(url|expression|image-set)\s*\(|\\/i

// A value that loads nothing: a style written in a widget never fetches an image or runs an expression.
export const isStyleValue = (value: unknown): value is string | number =>
  (typeof value === 'number' && Number.isFinite(value)) || (typeof value === 'string' && value.trim() !== '' && !LOADS_SOMETHING.test(value))

function usable(styles: unknown, into: StyleValues = {}): StyleValues {
  if (!isRecord(styles)) return into
  for (const [property, value] of Object.entries(styles)) if (isStyleValue(value)) into[property] = value
  return into
}

export function nodeStyle(node: TreeNode, holds: (test: Test) => boolean): StyleValues {
  const merged = usable(node.style)
  for (const rule of Array.isArray(node.styleWhen) ? node.styleWhen : []) if (isRecord(rule) && rule.if && holds(rule.if)) usable(rule.style, merged)
  return merged
}
