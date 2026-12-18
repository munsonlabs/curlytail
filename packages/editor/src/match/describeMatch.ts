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
