import type { Block, Definition, Kit } from '../types'
import { mapParts } from './parts'
import type { MappedDefinition, Part } from './parts'

type Rename = [from: string, to: string]

function currentProp(spec: Block, name: string): string | undefined {
  if (Object.hasOwn(spec.props, name)) return name
  return Object.entries(spec.props).find(([, prop]) => prop.renamedFrom === name)?.[0]
}

// A value already under the new name wins: the old one is only dropped.
function renameValues(values: Record<string, unknown> | undefined, spec: Block) {
  const renamed: Rename[] = []
  if (!values) return { values, renamed }
  const next: Record<string, unknown> = {}
  for (const [name, value] of Object.entries(values)) {
    const now = currentProp(spec, name)
    if (now === undefined || now === name) next[name] = value
    else {
      renamed.push([name, now])
      if (!Object.hasOwn(values, now)) next[now] = value
    }
  }
  return { values: renamed.length ? next : values, renamed }
}

function renamePart<P extends Part>(part: P, spec: Block, where: string) {
  const props = renameValues(part.props, spec)
  const bind = renameValues(part.bind, spec)
  const renamed = [...props.renamed, ...bind.renamed]
  if (!renamed.length) return { part, changes: [] }
  const next: P = { ...part }
  if (props.renamed.length) next.props = props.values
  if (bind.renamed.length) next.bind = bind.values
  return { part: next, changes: renamed.map(([from, to]) => `${spec.type}'s "${from}" is "${to}"${where}`) }
}

// A prop the block has dropped is kept as it was written, for validation to name, never quietly taken out.
export const renamedProps = (kit: Kit, definition: Definition): MappedDefinition =>
  mapParts(kit, definition, (part, { spec, where }) => renamePart(part, spec, where))
