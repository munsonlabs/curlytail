import { specOnly, withComponentSpecs } from '../components/specs'
import type { Definition, Kit, KitManifest } from '../types'

const kitOf = (manifest: KitManifest): Kit => ({
  id: manifest.id,
  blocks: Object.fromEntries(Object.entries(manifest.blocks).map(([type, spec]) => [type, specOnly(spec)])),
  sources: Object.fromEntries(Object.entries(manifest.sources).map(([id, { fields }]) => [id, { id, fields, setup: () => ({}) }])),
  themes: [],
  tokens: manifest.tokens,
  readers: { ...manifest.readers },
  iconSets: {},
})

// A kit of what the build a manifest is from can draw, with the `definitions`' components, to check a widget with.
export const manifestKit = (manifest: KitManifest, definitions: readonly Definition[] = []): Kit => withComponentSpecs(kitOf(manifest), definitions)
