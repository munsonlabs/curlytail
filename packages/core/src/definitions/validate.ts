import { DEFINITION_VERSION } from '../formats/definitions'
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

function versionProblems({ version }: Definition): Problem[] {
  if (version === DEFINITION_VERSION) return []
  return [{ message: versionIssue('widget', version, DEFINITION_VERSION) }]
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
    ...widgetStateProblems(definition),
    ...validateMatch(definition),
    ...fetchProblems(definition, kit),
    ...validateTree(kit, definition),
    ...schemeWarnings(kit, definition),
  ]
  return [...problems, ...validateVariants(kit, definition, problems)]
}

export const hasErrors = (problems: readonly Problem[]): boolean => problems.some((problem) => problem.severity !== 'warning')
