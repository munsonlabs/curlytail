import { DEFINITION_VERSION } from '../formats/definitions'
import { featureIssue, unknownFeatures } from '../formats/features'
import { versionIssue } from '../formats/steps'
import type { Definition, Kit, Problem } from '../types'
import { accessibilityWarnings } from './accessibility'
import { fetchProblems } from './fetch'
import { validateMatch } from './matchProblems'
import { readDefinition } from './read'
import { retiredWarnings } from './retired'
import { componentProblems } from './validate/component'
import { shapeProblems } from './validate/shape'
import { stateProblems } from './validate/state'
import { validateTree } from './validate/tree'
import { validateVariants } from './validate/variants'

function versionProblems(definition: Definition): Problem[] {
  const features = featureIssue(unknownFeatures(definition, 'definition'))
  const problems = features ? [{ message: features }] : []
  if (definition.version === DEFINITION_VERSION) return problems
  return [{ message: versionIssue('widget', definition.version, DEFINITION_VERSION) }, ...problems]
}

// Checked as it's read, as an app will read it to draw it. The shape first: every other check reads the tree as nodes,
// so until it is one they'd say nothing true.
export function validateDefinition(kit: Kit, given: unknown): Problem[] {
  const { definition } = readDefinition(kit, given as Definition)
  const shape = shapeProblems(definition)
  if (shape.length) return shape
  const problems = [
    ...versionProblems(definition),
    ...componentProblems(definition),
    ...stateProblems(definition),
    ...validateMatch(definition),
    ...fetchProblems(definition, kit),
    ...validateTree(kit, definition),
    ...accessibilityWarnings(definition),
    ...retiredWarnings(kit, definition),
  ]
  return [...problems, ...validateVariants(kit, definition, problems)]
}

export const hasErrors = (problems: readonly Problem[]): boolean => problems.some((problem) => problem.severity !== 'warning')

export const errorsOnly = (problems: readonly Problem[]): Problem[] => problems.filter((problem) => problem.severity !== 'warning')
