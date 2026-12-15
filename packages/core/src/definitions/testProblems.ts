import type { Condition, Test } from '../types'
import { CONDITION_OPS, takesList } from './match'
import { withoutNot } from './paths'

export type SingleTest = string | Condition

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

function groupProblem(group: unknown): string | undefined {
  if (!Array.isArray(group) || !group.length) return '"any" and "all" are lists of tests, with at least one'
  for (const test of group) {
    const problem = testShapeProblem(test)
    if (problem) return problem
  }
  return undefined
}

export function testShapeProblem(test: unknown): string | undefined {
  if (Array.isArray(test)) return 'Several tests are { "any": [...] } or { "all": [...] }, not a list alone'
  if (typeof test === 'string') return undefined
  if (!isRecord(test)) return 'A test is a path, a condition, or any or all of them'
  if ('any' in test && 'all' in test) return 'A test is { "any": [...] } or { "all": [...] }, not both'
  if ('any' in test) return groupProblem(test.any)
  if ('all' in test) return groupProblem(test.all)
  return undefined
}

export function singleTests(test: Test): SingleTest[] {
  if (typeof test === 'object' && 'any' in test) return test.any.flatMap(singleTests)
  if (typeof test === 'object' && 'all' in test) return test.all.flatMap(singleTests)
  return [test]
}

export function testPath(test: SingleTest): string | undefined {
  const path = typeof test === 'string' ? test : test.path
  return typeof path === 'string' && withoutNot(path) ? path : undefined
}

export function conditionProblem({ op, value }: Condition): string | undefined {
  if (!CONDITION_OPS.includes(op)) return `has an unknown test "${String(op)}"`
  if (takesList(op) && !Array.isArray(value)) return 'needs a list of values'
  if ((op === 'equals' || op === 'includes') && value === undefined) return 'needs a value'
  return undefined
}
