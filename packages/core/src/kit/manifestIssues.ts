import { mapParts } from '../definitions/parts'
import { readDefinition } from '../definitions/read'
import { validateDefinition } from '../definitions/validate'
import type { Definition, KitManifest, Problem } from '../types'
import { manifestKit } from './manifestKit'

const newerThanRead = (version: unknown, reads: number): string | undefined =>
  typeof version === 'number' && version > reads
    ? `It's a version ${version} widget, and the app installed reads up to version ${reads}: install a newer build of the app first`
    : undefined

// An app drawing a widget leaves out a prop its block hasn't got, so it's only a warning there; a build being sent one is refused.
function unknownProps(kit: ReturnType<typeof manifestKit>, definition: Definition): Problem[] {
  const problems: Problem[] = []
  mapParts(kit, definition, (part, { nodeId, type, spec }) => {
    for (const prop of Object.keys(part.props ?? {}))
      if (!Object.hasOwn(spec.props, prop)) problems.push({ nodeId, message: `${type} has no prop "${prop}"` })
    return { part, changes: [] }
  })
  return problems
}

// What the build a manifest is from couldn't draw of a widget, as it'd read it, each an error.
export function manifestIssues(manifest: KitManifest, definition: Definition, library: readonly Definition[] = []): Problem[] {
  const tooNew = newerThanRead(definition?.version, manifest.formats.definition)
  if (tooNew) return [{ message: tooNew }]
  const kit = manifestKit(manifest, library)
  const { definition: read } = readDefinition(kit, definition)
  const errors = validateDefinition(kit, read).filter((problem) => problem.severity !== 'warning')
  return [...errors, ...unknownProps(kit, read)]
}
