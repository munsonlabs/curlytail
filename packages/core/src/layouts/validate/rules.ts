import { ifProblems } from '../../definitions/validate/conditions'
import { sourceValues, typeIn } from '../../definitions/valuesInScope'
import type { Kit, Test } from '../../types'

// A page has no item, so a rule reads the kit's sources as the app's context gives them, as a variant's does a widget's.
export function ruleChecker(kit: Kit): (test: unknown) => string[] {
  const typeOf = typeIn(() => sourceValues(kit))
  return (test) => ifProblems(test as Test, 'rule', typeOf)
}
