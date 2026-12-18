import type { Test } from '@curlytail/core'
import { NOT_LABELS, OP_LABELS, ruleOf } from './conditions'

export function describeTest(test: Test): string {
  if (typeof test === 'object' && 'any' in test) return test.any.map(describeTest).join(' or ')
  if (typeof test === 'object' && 'all' in test) return test.all.map(describeTest).join(' and ')
  const rule = ruleOf(test)
  if (!rule) return 'a test it can’t read'
  const op = (rule.negate ? NOT_LABELS : OP_LABELS)[rule.op]
  return rule.op === 'exists' ? `${rule.path} ${op}` : `${rule.path} ${op} ${rule.text}`
}

export const describeMatch = (match: readonly Test[] | undefined): string =>
  match?.length ? `Data whose ${match.map(describeTest).join(' and ')}` : 'Any data'

// A widget's match in a word or two, as the switcher lists it: each test's value, or the last part of the path it
// checks is there, “not” before one turned round; “any data” with none.
export function matchSummary(match: readonly Test[] | undefined): string {
  const words = (match ?? []).map((test) => {
    const rule = ruleOf(test)
    if (!rule) return describeTest(test)
    const said = rule.op === 'exists' || !rule.text ? (rule.path.split('.').at(-1) ?? rule.path) : rule.text
    return rule.negate ? `not ${said}` : said
  })
  return words.filter(Boolean).join(' · ') || 'any data'
}
