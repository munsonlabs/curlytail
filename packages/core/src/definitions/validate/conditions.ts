import type { Test } from '../../types'
import { withoutNot } from '../paths'
import { conditionProblem, singleTests, testPath, testShapeProblem } from '../testProblems'
import type { SingleTest } from '../testProblems'
import type { TypeOf } from '../valuesInScope'
import { outOfScope } from './outOfScope'

export type TestRole = 'condition' | 'rule'

const NEEDS_PATH: Record<TestRole, string> = { condition: 'Condition needs a path', rule: 'Rule needs a path' }

const INCLUDES_IN = ['list', 'string', 'any']

function singleTestProblems(test: SingleTest, role: TestRole, typeOf: TypeOf): string[] {
  const path = testPath(test)
  if (!path) return [NEEDS_PATH[role]]
  const prefix = role === 'rule' ? 'Rule ' : ''
  const type = typeOf(withoutNot(path))
  if (!type) return [prefix + outOfScope(path)]
  if (type === 'action') return [`Can't use action "${path}" as a ${role}`]
  if (typeof test === 'string') return []
  const problem = conditionProblem(test)
  if (problem) return [`${prefix}"${path}" ${problem}`]
  if ((test.op === 'includes' || test.op === 'includesAny') && !INCLUDES_IN.includes(type))
    return [`Can't test whether a ${type} includes something ("${path}")`]
  return []
}

export function ifProblems(test: unknown, role: TestRole, typeOf: TypeOf): string[] {
  const shape = testShapeProblem(test)
  if (shape) return [shape]
  return singleTests(test as Test).flatMap((one) => singleTestProblems(one, role, typeOf))
}
