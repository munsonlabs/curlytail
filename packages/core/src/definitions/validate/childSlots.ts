import type { Block, Problem, TreeNode } from '../../types'
import { slotAccepts, slotHasRoom, slotNames, slotOf } from '../slots'

function namedSlotProblem(parent: TreeNode, block: Block, child: TreeNode): string | undefined {
  const named = slotNames(block)
  if (!child.slot || named.includes(child.slot)) return undefined
  return `${parent.type} has no slot "${child.slot}"${named.length ? ` (it has ${named.join(', ')})` : ''}`
}

export function childSlotProblems(parent: TreeNode, block: Block): Problem[] {
  if (!block.container) return []
  const problems: Problem[] = []
  const counts: Record<string, number> = {}
  for (const child of parent.children ?? []) {
    const slot = slotOf(child)
    const at = (message: string) => problems.push({ nodeId: child.id, message })
    const unnamed = namedSlotProblem(parent, block, child)
    if (unnamed) {
      at(unnamed)
      continue
    }
    if (!slotAccepts(block, child.slot, child.type)) at(`${parent.type}'s ${slot} slot doesn't take ${child.type}`)
    if (!slotHasRoom(block, child.slot, counts[slot] ?? 0)) at(`${parent.type}'s ${slot} slot has no room for another`)
    counts[slot] = (counts[slot] ?? 0) + 1
  }
  return problems
}
