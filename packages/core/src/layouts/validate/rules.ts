import { parsePath, withoutNot } from '../../definitions/paths'
import { singleTests, testPath, testShapeProblem } from '../../definitions/testProblems'
import { ifProblems } from '../../definitions/validate/conditions'
import { noticingOpenPaths, openPathWarning } from '../../definitions/validate/openPaths'
import { contextValues, openSources, typeIn } from '../../definitions/valuesInScope'
import type { Kit, Test } from '../../types'

export interface RuleProblem {
  message: string
  severity?: 'warning'
}

const outsideContext = (path: string) => `Rule "${path}" can only read the app's context (an open source, like app.*)`

// A page has no item, so a rule reads only the kit's open sources, the app's context, as a variant's reads a widget's.
export function ruleChecker(kit: Kit): (test: unknown) => RuleProblem[] {
  const open = openSources(kit)
  const scope = typeIn(() => contextValues(kit), open)
  return (test) => {
    if (testShapeProblem(test)) return ifProblems(test, 'rule', scope).map((message) => ({ message }))
    const paths = singleTests(test as Test).flatMap((one) => testPath(one) ?? [])
    const outside = paths.filter((path) => !open.includes(parsePath(withoutNot(path)).source))
    if (outside.length) return outside.map((path) => ({ message: outsideContext(path) }))
    const { typeOf, undeclared } = noticingOpenPaths(kit, scope)
    const problems: RuleProblem[] = ifProblems(test, 'rule', typeOf).map((message) => ({ message }))
    return [...problems, ...undeclared().map((path) => ({ message: openPathWarning(path), severity: 'warning' as const }))]
  }
}
