import type { Block, Problem, PropSpec, TreeNode } from '../../types'

function valueProblem(prop: PropSpec, value: unknown): string | undefined {
  if (prop.type === 'enum') return prop.options?.includes(value as string) ? undefined : `is one of ${prop.options?.join(', ')}`
  return typeof value === prop.type ? undefined : `is a ${prop.type}`
}

// One the block hasn't got is never passed on, so the widget draws as if it weren't there: a warning, not an error.
export function propProblems(node: TreeNode, block: Block): Problem[] {
  const problems: Problem[] = []
  for (const [name, value] of Object.entries(node.props ?? {})) {
    const prop = block.props[name]
    const problem = prop && valueProblem(prop, value)
    if (!prop) problems.push({ nodeId: node.id, message: `${node.type} has no prop "${name}"`, severity: 'warning' })
    else if (problem) problems.push({ nodeId: node.id, message: `${node.type}.${name} ${problem}` })
  }
  return problems
}

export const bindProblems = (node: TreeNode, block: Block): string[] =>
  Object.keys(node.bind ?? {})
    .filter((name) => !block.props[name])
    .map((name) => `${node.type} has no prop "${name}"`)
