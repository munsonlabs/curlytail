import type { Block, Definition, Kit, KitManifest } from '../types'
import { mapParts } from './parts'
import type { MappedDefinition, Part } from './parts'

export type NameFor = (name: string) => string | null | undefined

type Rename = [from: string, to: string | null]

function currentProp(spec: Block, name: string): string | undefined {
  if (Object.hasOwn(spec.props, name)) return name
  return Object.entries(spec.props).find(([, prop]) => prop.renamedFrom === name)?.[0]
}

// A value already under the new name wins: the old one is only dropped.
function renameValues(values: Record<string, unknown> | undefined, nameFor: NameFor) {
  const renamed: Rename[] = []
  if (!values) return { values, renamed }
  const next: Record<string, unknown> = {}
  for (const [name, value] of Object.entries(values)) {
    const now = nameFor(name)
    if (now === undefined || now === name) next[name] = value
    else {
      renamed.push([name, now])
      if (now !== null && !Object.hasOwn(values, now)) next[now] = value
    }
  }
  return { values: renamed.length ? next : values, renamed }
}

export function renamePart<P extends Part>(part: P, nameFor: NameFor, say: (from: string, to: string | null) => string) {
  const props = renameValues(part.props, nameFor)
  const bind = renameValues(part.bind, nameFor)
  const renamed = [...props.renamed, ...bind.renamed]
  if (!renamed.length) return { part, changes: [] }
  const next: P = { ...part }
  if (props.renamed.length) next.props = props.values
  if (bind.renamed.length) next.bind = bind.values
  return { part: next, changes: renamed.map(([from, to]) => say(from, to)) }
}

const saysRenamed = (type: string, where: string) => (from: string, to: string | null) => `${type}'s "${from}" is "${to}"${where}`

// A prop the block has dropped is kept as it was written, for validation to name, never quietly taken out.
export const renamedProps = (kit: Kit, definition: Definition): MappedDefinition =>
  mapParts(kit, definition, (part, { type, spec, where }) => renamePart(part, (name) => currentProp(spec, name), saysRenamed(type, where)))

// A build that has a prop's new name reads its old one through `renamedFrom`, so the old name suits every build until all have the new.
export function namesForBuilds(kit: Kit, definition: Definition, manifests: readonly KitManifest[] = []): MappedDefinition {
  if (!manifests.length) return { definition, changes: [] }
  return mapParts(kit, definition, (part, { type, spec, where }) => {
    const lacksNewName = (name: string, old: string) =>
      manifests.some((manifest) => {
        const built = manifest.blocks[type]
        return !!built && !Object.hasOwn(built.props ?? {}, name) && Object.hasOwn(built.props ?? {}, old)
      })
    const oldName = (name: string) => {
      const old = spec.props[name]?.renamedFrom
      return old && lacksNewName(name, old) ? old : undefined
    }
    return renamePart(part, oldName, saysRenamed(type, where))
  })
}
