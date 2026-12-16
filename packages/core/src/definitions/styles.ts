import type { StyleValues, Test, TreeNode } from '../types'

// A value that loads nothing: a style written in a widget never fetches an image or runs an expression.
export const isStyleValue = (value: unknown): value is string | number =>
  (typeof value === 'number' && Number.isFinite(value)) ||
  (typeof value === 'string' && value.trim() !== '' && !/(url|expression|image-set)\s*\(/i.test(value))

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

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
