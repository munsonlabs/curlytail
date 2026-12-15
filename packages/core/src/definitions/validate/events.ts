import type { Block, TreeNode } from '../../types'

export function eventProblems(node: TreeNode, block: Block): string[] {
  const problems: string[] = []
  for (const event of Object.keys(node.on ?? {})) {
    if (event !== 'click') problems.push(`Widgets only handle "click", not "${event}"`)
    else if (!block.clickable) problems.push(`${node.type} can't be tapped`)
  }
  return problems
}
