import { withComponentSpecs } from '../components/specs'
import { DEFINITION_VERSION } from '../formats/definitions'
import { featureIssue, unknownFeatures } from '../formats/features'
import { versionIssue } from '../formats/steps'
import type { Definition, Kit, Problem } from '../types'
import { fetchProblems } from './fetch'
import { validateMatch } from './matchProblems'
import { readDefinition } from './read'
import { schemeWarnings } from './schemeColours'
import { componentProblems } from './validate/component'
import { shapeProblems } from './validate/shape'
import { stateProblems } from './validate/state'
import { validateTree } from './validate/tree'
import { validateVariants } from './validate/variants'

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
    ...validateMatch(definition),
    ...fetchProblems(definition, kit),
    ...validateTree(kit, definition),
    ...schemeWarnings(kit, definition),
  ]
  return [...problems, ...validateVariants(kit, definition, problems)]
}

export const hasErrors = (problems: readonly Problem[]): boolean => problems.some((problem) => problem.severity !== 'warning')

export const errorsOnly = <Each extends Pick<Problem, 'severity'>>(problems: readonly Each[]): Each[] =>
  problems.filter((problem) => problem.severity !== 'warning')
