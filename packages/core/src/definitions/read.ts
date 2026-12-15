import { DEFINITION_VERSION, upgradeDefinition } from '../formats/definitionFormat'
import type { Definition, Kit, ReadDefinition, ReadOptions } from '../types'
import { renamedProps } from './renames'

// By kit, then by the version brought up to, then by definition: drawing a widget again costs nothing.
const broughtUp = new WeakMap<Kit, Map<number, WeakMap<Definition, ReadDefinition>>>()

function keptFor(kit: Kit, to: number): WeakMap<Definition, ReadDefinition> {
  const byVersion = broughtUp.get(kit) ?? new Map<number, WeakMap<Definition, ReadDefinition>>()
  broughtUp.set(kit, byVersion)
  const kept = byVersion.get(to) ?? new WeakMap<Definition, ReadDefinition>()
  byVersion.set(to, kept)
  return kept
}

function readUncached(kit: Kit, definition: Definition, to: number): ReadDefinition {
  const formatted = upgradeDefinition(definition, { to })
  if (formatted.problem) return { definition, changes: [], problem: formatted.problem }
  if (typeof formatted.value.root !== 'object' || formatted.value.root === null) return { definition: formatted.value, changes: formatted.changes }
  const renamed = renamedProps(kit, formatted.value)
  return { definition: renamed.definition, changes: [...formatted.changes, ...renamed.changes] }
}

export function readDefinition(kit: Kit, definition: Definition, { to = DEFINITION_VERSION }: ReadOptions = {}): ReadDefinition {
  if (typeof definition !== 'object' || definition === null) return { definition, changes: [] }
  const kept = keptFor(kit, to)
  const found = kept.get(definition)
  if (found) return found
  const read = readUncached(kit, definition, to)
  kept.set(definition, read)
  return read
}
