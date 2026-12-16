import { blocksWithComponents, componentSpec, isComponent, SLOT_SPEC } from '../components/define'
import type { Block, BlockSpec, Definition, Kit, KitManifest } from '../types'

// A manifest's blocks are specs alone: enough to check a widget against, never to draw one.
const DRAWS_NOTHING = { render: () => null }

const specOnly = (spec: BlockSpec): Block => ({ ...spec, component: DRAWS_NOTHING })

function blocksOf(manifest: KitManifest, library: readonly Definition[]): Record<string, Block> {
  const blocks = Object.fromEntries(Object.entries(manifest.blocks).map(([type, spec]) => [type, specOnly(spec)]))
  const components = library.filter(isComponent)
  if (!components.length) return blocks
  return blocksWithComponents({ ...blocks, [SLOT_SPEC.type]: specOnly(SLOT_SPEC) }, components, (component) => specOnly(componentSpec(component)))
}

// A kit of what the build a manifest is from can draw, with a library's components, to check a widget with.
export const manifestKit = (manifest: KitManifest, library: readonly Definition[] = []): Kit => ({
  id: manifest.id,
  blocks: blocksOf(manifest, library),
  sources: Object.fromEntries(Object.entries(manifest.sources).map(([id, { fields }]) => [id, { id, fields, setup: () => ({}) }])),
  themes: [],
  tokens: manifest.tokens,
  readers: { ...manifest.readers },
  iconSets: {},
})
