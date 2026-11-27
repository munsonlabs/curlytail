import { validateMatch } from './match.js'
import { validateTree } from './validate/tree.js'
import { validateVariants } from './validate/variants.js'

/** The version of a widget definition this Curlytail reads. */
export const DEFINITION_VERSION = 2

/**
 * Every issue with a definition for a kit: `{ message, nodeId?, variant?, severity? }`. None means it draws as
 * written. An issue is an error unless its `severity` says `warning`. Nothing here throws: a widget's author gets
 * what's wrong back, as sentences, to show.
 */
export function validateDefinition(kit, definition) {
  const issues = []
  if (definition.version !== DEFINITION_VERSION)
    issues.push({ message: `Unsupported widget version ${String(definition.version)}, expected ${DEFINITION_VERSION}` })
  issues.push(...validateMatch(definition))
  issues.push(...validateTree(kit, definition))
  issues.push(...validateVariants(kit, definition, issues))
  return issues
}

/** Whether any of `issues` is an error, not a warning: one that stops a widget being published or loaded. */
export const hasErrors = (issues) => issues.some((i) => i.severity !== 'warning')
