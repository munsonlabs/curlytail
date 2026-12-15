import type { Problem, Test } from '../types'
import { conditionProblem, singleTests, testPath, testShapeProblem } from './testProblems'

function matchTestProblem(test: unknown): string | undefined {
  const shape = testShapeProblem(test)
  if (shape) return `: ${shape}`
  for (const one of singleTests(test as Test)) {
    if (!testPath(one)) return ' needs a path'
    const problem = typeof one === 'string' ? undefined : conditionProblem(one)
    if (problem) return ` ${problem}`
  }
  return undefined
}

export function validateMatch(definition: { match?: unknown }): Problem[] {
  const { match } = definition
  if (match === undefined) return []
  if (!Array.isArray(match)) return [{ message: '"match" is a list of conditions, every one of which must hold' }]
  return match.flatMap((test, at) => {
    const problem = matchTestProblem(test)
    return problem ? [{ message: `Condition ${at + 1}${problem}` }] : []
  })
}
