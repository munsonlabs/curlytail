import type { Definition, Kit, Problem } from '../types'
import { validateMatch } from './matchProblems'
import { schemeWarnings } from './schemeColours'
import { shapeProblems } from './validate/shape'
import { validateTree } from './validate/tree'
import { validateVariants } from './validate/variants'

export const DEFINITION_VERSION = 2

function versionProblems({ version }: Definition): Problem[] {
  if (version === DEFINITION_VERSION) return []
  return [{ message: `Unsupported widget version ${String(version)}, expected ${DEFINITION_VERSION}` }]
}

// The shape first: every other check reads the tree as nodes, so until it is one they'd say nothing true.
export function validateDefinition(kit: Kit, given: unknown): Problem[] {
  const shape = shapeProblems(given)
  if (shape.length) return shape
  const definition = given as Definition
  const problems = [
    ...versionProblems(definition),
    ...validateMatch(definition),
    ...validateTree(kit, definition),
    ...schemeWarnings(kit, definition),
  ]
  return [...problems, ...validateVariants(kit, definition, problems)]
}

export const hasErrors = (problems: readonly Problem[]): boolean => problems.some((problem) => problem.severity !== 'warning')
