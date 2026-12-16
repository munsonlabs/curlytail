import type { Block, Definition, Kit, NodeOverride, TreeNode, Variant } from '../types'

export interface Part {
  props?: Record<string, unknown>
  bind?: Record<string, unknown>
}

export interface PartAbout {
  nodeId: string
  type: string
  spec: Block
  where: string
}

export interface ChangedPart<P extends Part> {
  part: P
  changes: string[]
}

export type ChangePart = <P extends Part>(part: P, about: PartAbout) => ChangedPart<P>

export interface MappedDefinition {
  definition: Definition
  changes: string[]
}

export const unknownProps = (spec: Block, values: Record<string, unknown> | undefined): string[] =>
  Object.keys(values ?? {}).filter((name) => !Object.hasOwn(spec.props, name))

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

// Every node and every variant's override of one, with its block's spec. What isn't shaped as a part (validation's to
// name) and a part whose block the kit hasn't got are left as they are; nothing given is changed.
export function mapParts(kit: Kit, definition: Definition, change: ChangePart): MappedDefinition {
  const changes: string[] = []
  const typeOf = new Map<string, string>()

  function changed<P extends Part>(part: P, nodeId: string, type: string | undefined, where: string): P {
    const spec = type === undefined ? undefined : kit.blocks[type]
    if (!spec || !isRecord(part)) return part
    const made = change(part, { nodeId, type: spec.type, spec, where })
    changes.push(...made.changes)
    return made.part
  }

  function visit(node: TreeNode): TreeNode {
    if (!isRecord(node)) return node
    typeOf.set(node.id, node.type)
    const own = changed(node, node.id, node.type, '')
    const children = Array.isArray(node.children) ? node.children.map(visit) : undefined
    return children?.some((child, at) => child !== node.children?.[at]) ? { ...own, children } : own
  }

  function visitVariant(variant: Variant): Variant {
    if (!isRecord(variant) || !isRecord(variant.overrides)) return variant
    const overrides: Record<string, NodeOverride> = {}
    for (const [nodeId, override] of Object.entries(variant.overrides))
      overrides[nodeId] = changed(override, nodeId, typeOf.get(nodeId), ` in variant "${variant.id}"`)
    const same = Object.entries(overrides).every(([nodeId, override]) => override === variant.overrides?.[nodeId])
    return same ? variant : { ...variant, overrides }
  }

  const root = visit(definition.root)
  const variants = Array.isArray(definition.variants) ? definition.variants.map(visitVariant) : undefined
  if (!changes.length) return { definition, changes }
  return { definition: { ...definition, root, ...(variants && { variants }) }, changes }
}
