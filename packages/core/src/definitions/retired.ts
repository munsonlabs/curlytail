import type { Definition, Kit, Problem, RetiredUse } from '../types'
import { walk } from './tree'

type RetiredHere = Omit<RetiredUse, 'id' | 'name'>

function retiredIn(kit: Kit, definition: Definition): RetiredHere[] {
  const uses: RetiredHere[] = []
  walk(definition.root, (node) => {
    const retired = kit.blocks[node.type]?.retired
    if (!retired) return
    const block = kit.blocks[node.type]!.label ?? node.type
    const named = typeof retired === 'string' ? (kit.blocks[retired]?.label ?? retired) : undefined
    // A new version of a block keeps its label, so its replacement is "the newer" one.
    const replacement = named && (named === block ? `the newer ${block}` : named)
    uses.push({ nodeId: node.id, type: node.type, block, ...(replacement && { replacement }) })
  })
  return uses
}

export const retiredUses = (kit: Kit, definitions: readonly Definition[]): RetiredUse[] =>
  definitions.flatMap((definition) =>
    retiredIn(kit, definition).map((use) => ({ id: definition.id, name: definition.name ?? definition.id, ...use })),
  )

export const retiredWarnings = (kit: Kit, definition: Definition): Problem[] =>
  retiredIn(kit, definition).map(({ nodeId, block, replacement }) => ({
    nodeId,
    severity: 'warning',
    message: replacement
      ? `${block} is retired: it still draws, but use ${replacement} instead.`
      : `${block} is retired: it still draws, but use another block for anything new.`,
  }))
