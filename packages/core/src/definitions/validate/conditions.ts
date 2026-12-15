import type { Problem, Test } from '../../types'
import { withoutNot } from '../paths'
import { conditionProblem, singleTests, testPath, testShapeProblem } from './testProblems'
import type { SingleTest } from './testProblems'
import type { TypeOf } from '../valuesInScope'
import { outOfScope } from './outOfScope'

type TestRole = 'condition' | 'rule'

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

// A `match` is read before any source is set up, on the raw data, so any path may be there.
const anyPath: TypeOf = () => 'any'

export function matchProblems(definition: { match?: unknown }): Problem[] {
  const { match } = definition
  if (match === undefined) return []
  if (!Array.isArray(match)) return [{ message: '"match" is a list of conditions, every one of which must hold' }]
  return match.flatMap((test, at) =>
    ifProblems(test, 'condition', anyPath).map((message) => ({
      message: message === NEEDS_PATH.condition ? `Condition ${at + 1} needs a path` : `Condition ${at + 1}: ${message}`,
    })),
  )
}
