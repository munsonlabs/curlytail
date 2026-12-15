import type { Test } from '../../types'
import { conditionProblem, singleTests, testPath, testShapeProblem } from '../testProblems'
import type { SingleTest } from '../testProblems'

export type TestRole = 'condition' | 'rule'

const NEEDS_PATH: Record<TestRole, string> = { condition: 'Condition needs a path', rule: 'Rule needs a path' }

function singleTestProblems(test: SingleTest, role: TestRole): string[] {
  const path = testPath(test)
  if (!path) return [NEEDS_PATH[role]]
  if (typeof test === 'string') return []
  const problem = conditionProblem(test)
  return problem ? [`${role === 'rule' ? 'Rule ' : ''}"${path}" ${problem}`] : []
}

export function ifProblems(test: unknown, role: TestRole): string[] {
  const shape = testShapeProblem(test)
  if (shape) return [shape]
  return singleTests(test as Test).flatMap((one) => singleTestProblems(one, role))
}
