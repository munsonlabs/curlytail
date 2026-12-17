import type { Block, BlockSpec, Definition, Kit } from '../types'
import { blocksWithComponents, componentSpec, isComponent, SLOT_SPEC } from './define'

const DRAWS_NOTHING = { render: () => null }

export const specOnly = (spec: BlockSpec): Block => ({ ...spec, component: DRAWS_NOTHING })

// Enough to check a widget using one of the library's components against, never to draw it.
export function withComponentSpecs(kit: Kit, definitions: readonly Definition[]): Kit {
  const components = definitions.filter(isComponent)
  if (!components.length) return kit
  const blocks = blocksWithComponents({ ...kit.blocks, [SLOT_SPEC.type]: specOnly(SLOT_SPEC) }, components, (component) =>
    specOnly(componentSpec(component)),
  )
  return { ...kit, blocks }
}
