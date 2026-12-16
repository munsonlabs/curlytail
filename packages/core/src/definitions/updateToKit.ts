import { WRITE_DEFINITION_VERSION } from '../formats/definitionSteps'
import type { Definition, Kit, KitChange, UpdatedDrafts, UpdateOptions } from '../types'
import { mapParts, unknownProps } from './parts'
import type { MappedDefinition } from './parts'
import { readDefinition } from './read'
import { renamePart } from './renames'

const withoutDropped = (kit: Kit, definition: Definition): MappedDefinition =>
  mapParts(kit, definition, (part, { type, spec, where }) => {
    const dropped = unknownProps(spec, { ...part.props, ...part.bind })
    return renamePart(
      part,
      (name) => (dropped.includes(name) ? null : undefined),
      (from) => `${type}'s "${from}" is taken out${where}`,
    )
  })

function updated(kit: Kit, given: Definition, dropUnknown: boolean): { definition: Definition; changes: string[] } {
  // To the version an editor writes, which may lag the newest this Curlytail reads.
  const read = readDefinition(kit, given, { to: WRITE_DEFINITION_VERSION })
  if (read.problem || typeof read.definition.root !== 'object' || read.definition.root === null) return { definition: given, changes: [] }
  const stripped = dropUnknown ? withoutDropped(kit, read.definition) : { definition: read.definition, changes: [] }
  const changes = [...read.changes, ...stripped.changes]
  return { definition: changes.length ? stripped.definition : given, changes }
}

// Only blocks the kit has are touched: one it hasn't is another problem, for validation to name.
export function updateToKit(kit: Kit, drafts: readonly Definition[], { dropUnknown = true }: UpdateOptions = {}): UpdatedDrafts {
  const changes: KitChange[] = []
  const next = drafts.map((given) => {
    const made = updated(kit, given, dropUnknown)
    changes.push(...made.changes.map((change) => ({ widget: given.name ?? given.id, change })))
    return made.definition
  })
  return { drafts: changes.length ? next : drafts, changes }
}

export const describeChange = ({ widget, change }: KitChange): string => `${widget}: ${change}`
