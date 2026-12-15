import type { Definition, VariantRule } from '../types'
import { hasTest, ifHolds } from './match'
import type { ValueReader } from './match'
import { widthToSize } from './sizes'

export interface VariantContext {
  width: number | undefined
  readValue: ValueReader
}

// Every check a rule makes, and at least one: a rule that checks nothing is drawn only when pinned.
export function ruleMatches(rule: VariantRule | undefined, { width, readValue }: VariantContext): boolean {
  if (!rule) return false
  const checks: boolean[] = []
  if (hasTest(rule.if)) checks.push(ifHolds(rule.if, readValue))
  if (rule.size?.length) checks.push(width !== undefined && rule.size.includes(widthToSize(width)))
  if (rule.minWidth != null) checks.push(width !== undefined && width >= rule.minWidth)
  if (rule.maxWidth != null) checks.push(width !== undefined && width <= rule.maxWidth)
  return checks.length > 0 && checks.every(Boolean)
}

export const matchVariant = (definition: Definition, context: VariantContext): string | undefined =>
  definition.variants?.find((variant) => ruleMatches(variant.when, context))?.id
