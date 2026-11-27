import { DEFINITION_VERSION, upgradeDefinition } from '../formats/definitions.js'
import { renamedProps } from './renames.js'

/**
 * A definition as this Curlytail and `kit` read it now: Curlytail's format steps (`formats/`), then each prop a block
 * of the kit has renamed since (`renamedFrom`) read under its new name. `{ definition, changes, problem? }`: `changes`
 * what was brought up, as sentences; `problem` when it's from a newer Curlytail, or can't be brought up, left as it is
 * for validation to refuse.
 *
 * Every reader calls it (`<Widget>`, the loader, validation), so nothing published is ever rewritten: it's brought up
 * each time it's read. It never changes what it's given, answers the same definition when there's nothing to do, and
 * reading what it answers again changes nothing more.
 */
export function readDefinition(kit, definition, { to = DEFINITION_VERSION } = {}) {
  if (!definition || typeof definition !== 'object') return { definition, changes: [] }
  const formatted = upgradeDefinition(definition, { to })
  if (formatted.problem) return { definition: formatted.definition, changes: [], problem: formatted.problem }
  if (!kit?.blocks || !formatted.definition.root) return formatted
  const renamed = renamedProps(kit, formatted.definition)
  return { definition: renamed.definition, changes: [...formatted.changes, ...renamed.changes] }
}
