import type { Definition, Scheme, VariantRule } from '../types'
import { hasTest, ifHolds } from './match'
import type { ValueReader } from './match'
import { widthToSize } from './sizes'

export interface VariantContext {
  width: number | undefined
  scheme?: Scheme
  readValue: ValueReader
}

// Every check a rule makes, and at least one: a rule that checks nothing is drawn only when pinned.
export function ruleMatches(rule: VariantRule | undefined, { width, scheme, readValue }: VariantContext): boolean {
  if (!rule) return false
  const checks: boolean[] = []
  if (hasTest(rule.if)) checks.push(ifHolds(rule.if, readValue))
  if (rule.size?.length) checks.push(width !== undefined && rule.size.includes(widthToSize(width)))
  if (rule.minWidth != null) checks.push(width !== undefined && width >= rule.minWidth)
  if (rule.maxWidth != null) checks.push(width !== undefined && width <= rule.maxWidth)
  if (rule.scheme) checks.push(scheme === rule.scheme)
  return checks.length > 0 && checks.every(Boolean)
}

// The first that holds in each group, those with none a group of their own; groups combine, in the definition's order.
export function matchVariant(definition: Definition, context: VariantContext): string | undefined {
  const picked = new Map<string, string>()
  for (const variant of definition.variants ?? []) {
    const group = variant.group ?? ''
    if (!picked.has(group) && ruleMatches(variant.when, context)) picked.set(group, variant.id)
  }
  return picked.size ? [...picked.values()].join(' ') : undefined
}
