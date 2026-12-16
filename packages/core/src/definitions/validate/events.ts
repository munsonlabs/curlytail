import type { Block, TreeNode } from '../../types'
import { parseAction } from '../paths'
import type { TypeOf } from '../valuesInScope'
import { outOfScope } from './outOfScope'

function eventProblem(node: TreeNode, block: Block, event: string): string | undefined {
  if (event === 'click') return block.clickable ? undefined : `${node.type} can't be tapped`
  if (block.events && Object.hasOwn(block.events, event)) return undefined
  const own = Object.keys(block.events ?? {})
  return `${node.type} has no "${event}" event${own.length ? ` (it has ${own.join(', ')})` : ''}`
}

export function eventProblems(node: TreeNode, block: Block, typeOf: TypeOf): string[] {
  const problems: string[] = []
  for (const [event, binding] of Object.entries(node.on ?? {})) {
    const problem = eventProblem(node, block, event)
    if (problem) problems.push(problem)
    const { action, arg } = parseAction(binding)
    if (typeOf(action) !== 'action') problems.push(`"${action}" isn't an action in scope`)
    if (arg && !typeOf(arg)) problems.push(outOfScope(arg))
  }
  return problems
}
