import type { Test } from '@curlytail/core'
import { NOT_LABELS, OP_LABELS, ruleOf } from './conditions'

export function describeTest(test: Test): string {
  const rule = ruleOf(test)
  if (!rule) return 'any of several tests'
  const op = (rule.negate ? NOT_LABELS : OP_LABELS)[rule.op]
  return rule.op === 'exists' ? `${rule.path} ${op}` : `${rule.path} ${op} ${rule.text}`
}

export const describeMatch = (match: readonly Test[] | undefined): string =>
  match?.length ? `Data whose ${match.map(describeTest).join(' and ')}` : 'Any data'
