import type { ConditionOp, Problem } from '../types'
import { CONDITION_OPS, takesList } from './match'
import { withoutNot } from './paths'

const isOp = (op: unknown): op is ConditionOp => CONDITION_OPS.includes(op as ConditionOp)

function conditionProblem({ path, op, value }: Record<string, unknown>): string | undefined {
  if (typeof path !== 'string' || !withoutNot(path)) return 'needs a path'
  if (!isOp(op)) return `has an op Curlytail doesn’t know, "${String(op)}"`
  if (takesList(op) && !Array.isArray(value)) return `needs a list of values for "${op}"`
  if ((op === 'equals' || op === 'includes') && value === undefined) return `needs a value for "${op}"`
  return undefined
}

function groupProblem(group: unknown): string | undefined {
  if (!Array.isArray(group) || !group.length) return 'has an "any" or "all" that isn’t a list of at least one test'
  for (const test of group) {
    const problem = testProblem(test)
    if (problem) return problem
  }
  return undefined
}

function testProblem(test: unknown): string | undefined {
  if (typeof test === 'string') return withoutNot(test) ? undefined : 'needs a path'
  if (Array.isArray(test)) return 'is a list alone: several tests are { "any": [...] } or { "all": [...] }'
  if (typeof test !== 'object' || test === null) return 'isn’t a test: a path, a condition, or any or all of them'
  if ('any' in test && 'all' in test) return 'has both "any" and "all": a test is one or the other'
  if ('any' in test) return groupProblem(test.any)
  if ('all' in test) return groupProblem(test.all)
  return conditionProblem(test as Record<string, unknown>)
}

export function validateMatch(definition: { match?: unknown }): Problem[] {
  const { match } = definition
  if (match === undefined) return []
  if (!Array.isArray(match)) return [{ message: '"match" is a list of tests, every one of which must hold' }]
  return match.flatMap((test, at) => {
    const problem = testProblem(test)
    return problem ? [{ message: `Test ${at + 1} of "match" ${problem}` }] : []
  })
}
