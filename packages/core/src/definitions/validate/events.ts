import type { Block, TreeNode } from '../../types'
import { parseAction } from '../paths'
import type { TypeOf } from '../valuesInScope'
import { outOfScope } from './outOfScope'

export function eventProblems(node: TreeNode, block: Block, typeOf: TypeOf): string[] {
  const problems: string[] = []
  for (const [event, binding] of Object.entries(node.on ?? {})) {
    if (event !== 'click') problems.push(`Widgets only handle "click", not "${event}"`)
    else if (!block.clickable) problems.push(`${node.type} can't be tapped`)
    const { action, arg } = parseAction(binding)
    if (typeOf(action) !== 'action') problems.push(`"${action}" isn't an action in scope`)
    if (arg && !typeOf(arg)) problems.push(outOfScope(arg))
  }
  return problems
}
