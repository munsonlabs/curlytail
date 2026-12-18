import { validateMatch } from './match.js'
import { readDefinition } from './read.js'
import { validateTree } from './validate/tree.js'
import { validateVariants } from './validate/variants.js'
import { DEFINITION_VERSION } from '../formats/definitions.js'
import { featureIssue, unknownFeatures } from '../formats/features.js'
import { versionIssue } from '../formats/steps.js'

/**
 * Every issue with a definition for a kit: `{ message, nodeId?, variant?, severity? }`. None means it draws as
 * written. An issue is an error unless its `severity` says `warning`. It's checked as it's read
 * (`readDefinition`), as an app will bring it up to draw it, and one from a newer Curlytail, or needing a feature this
 * one doesn't know, is refused. Nothing here
 * throws: a widget's author gets what's wrong back, as sentences, to show.
 */
export function validateDefinition(kit, given) {
  const { definition } = readDefinition(kit, given)
  const issues = []
  if (definition.version !== DEFINITION_VERSION) issues.push({ message: versionIssue('widget', definition.version, DEFINITION_VERSION) })
  const features = featureIssue(unknownFeatures(definition, 'definition'))
  if (features) issues.push({ message: features })
  issues.push(...validateMatch(definition))
  issues.push(...validateTree(kit, definition))
  issues.push(...validateVariants(kit, definition, issues))
  return issues
}

/** Whether any of `issues` is an error, not a warning: one that stops a widget being published or loaded. */
export const hasErrors = (issues) => issues.some((i) => i.severity !== 'warning')
