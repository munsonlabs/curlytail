import type { Definition, Kit, Problem } from '../../types'
import { hasTest } from '../match'
import { walk } from '../tree'
import { repeatsAbove, scopeUnder } from '../valuesInScope'
import { childSlotProblems } from './childSlots'
import { ifProblems } from './conditions'
import { eventProblems } from './events'
import { noticingOpenPaths, openPathWarning } from './openPaths'
import { bindProblems, propProblems, requiredProblems } from './props'
import { styleProblems } from './styles'

// Each node's problems in the order a reader would fix them: its id, its block, then what it says to that block.
export function validateTree(kit: Kit, definition: Definition): Problem[] {
  const problems: Problem[] = []
  const seen = new Set<string>()
  const repeats = repeatsAbove(kit, definition.root)
  walk(definition.root, (node) => {
    const at = (message: string) => problems.push({ nodeId: node.id, message })
    if (seen.has(node.id)) at(`Duplicate node id "${node.id}"`)
    seen.add(node.id)
    const block = kit.blocks[node.type]
    if (!block) {
      at(`Unknown block "${node.type}"`)
      return
    }
    const { typeOf, undeclared } = noticingOpenPaths(kit, scopeUnder(kit, definition, repeats.get(node.id) ?? null))
    problems.push(...propProblems(node, block), ...requiredProblems(node, block))
    bindProblems(node, block, typeOf).forEach(at)
    eventProblems(node, block, typeOf).forEach(at)
    if (hasTest(node.if)) ifProblems(node.if, 'condition', typeOf).forEach(at)
    styleProblems(node, typeOf).forEach(at)
    if (node.children?.length && !block.container) at(`${node.type} can't have children`)
    problems.push(...childSlotProblems(node, block))
    for (const path of undeclared()) problems.push({ nodeId: node.id, message: openPathWarning(path), severity: 'warning' })
  })
  return problems
}
