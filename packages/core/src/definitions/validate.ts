import { withComponentSpecs } from '../components/specs'
import { DEFINITION_VERSION } from '../formats/definitionFormat'
import { featureProblem, unknownFeatures } from '../formats/features'
import { versionProblem } from '../formats/steps'
import type { Definition, Kit, Problem } from '../types'
import { accessibilityWarnings } from './validate/accessibility'
import { fetchProblems } from './validate/fetch'
import { matchProblems } from './validate/conditions'
import { readDefinition } from './read'
import { retiredWarnings } from './validate/retired'
import { schemeWarnings } from './validate/schemeColours'
import { componentProblems } from './validate/component'
import { shapeProblems } from './validate/shape'
import { widgetStateProblems } from './validate/widgetState'
import { treeProblems } from './validate/tree'
import { variantProblems } from './validate/variants'

function versionProblems(definition: Definition): Problem[] {
  const features = featureProblem(unknownFeatures(definition, 'definition'))
  const problems = features ? [{ message: features }] : []
  if (definition.version === DEFINITION_VERSION) return problems
  return [{ message: versionProblem('widget', definition.version, DEFINITION_VERSION) }, ...problems]
}

// Checked as it's read, as an app will read it to draw it, with the `definitions`' components as blocks it may use. The
// shape first: every other check reads the tree as nodes, so until it is one they'd say nothing true.
export function validateDefinition(given: Kit, widget: unknown, { definitions = [] }: { definitions?: readonly Definition[] } = {}): Problem[] {
  const kit = withComponentSpecs(given, definitions)
  const { definition } = readDefinition(kit, widget as Definition)
  const shape = shapeProblems(definition)
  if (shape.length) return shape
  const problems = [
    ...versionProblems(definition),
    ...componentProblems(definition),
    ...widgetStateProblems(definition),
    ...matchProblems(definition),
    ...fetchProblems(definition, kit),
    ...treeProblems(kit, definition),
    ...accessibilityWarnings(definition),
    ...retiredWarnings(kit, definition),
    ...schemeWarnings(kit, definition),
  ]
  return [...problems, ...variantProblems(kit, definition, problems)]
}

export const hasErrors = (problems: readonly Problem[]): boolean => problems.some((problem) => problem.severity !== 'warning')

export const errorsOnly = <Each extends Pick<Problem, 'severity'>>(problems: readonly Each[]): Each[] =>
  problems.filter((problem) => problem.severity !== 'warning')
