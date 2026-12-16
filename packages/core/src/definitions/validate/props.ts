import { fitsPropType } from '../../components/componentSpec'
import { article, typeWords } from './typeWords'
import type { Block, Problem, PropSpec, TreeNode } from '../../types'
import type { TypeOf } from '../valuesInScope'
import { outOfScope } from './outOfScope'

function valueProblem(prop: PropSpec, value: unknown): string | undefined {
  if (prop.type === 'action') return 'is an action: bind it to one'
  if (fitsPropType(prop.type, value, prop.options)) return undefined
  return prop.type === 'enum' ? `is one of ${prop.options?.join(', ')}` : `is ${typeWords(prop.type)}`
}

const given = (node: TreeNode, name: string): boolean =>
  (!!node.props && Object.hasOwn(node.props, name)) || (!!node.bind && Object.hasOwn(node.bind, name))

// A component's use must give each prop it says it needs.
export function requiredProblems(node: TreeNode, block: Block): Problem[] {
  return Object.entries(block.props)
    .filter(([name, prop]) => prop.required && !given(node, name))
    .map(([name]) => ({ nodeId: node.id, message: `${node.type} needs "${name}"` }))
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

const article = (type: string): string => (/^[aeiou]/.test(type) ? 'an' : 'a')

function bindProblem(node: TreeNode, block: Block, name: string, path: string, typeOf: TypeOf): string | undefined {
  const prop = block.props[name]
  if (!prop) return `${node.type} has no prop "${name}"`
  if (!prop.accepts) return `${node.type}.${name} can't be bound`
  const type = typeOf(path)
  if (!type) return outOfScope(path)
  if (type !== 'any' && !prop.accepts.includes(type)) return `${node.type}.${name} can't take ${article(type)} ${type} ("${path}")`
  return undefined
}

export function bindProblems(node: TreeNode, block: Block, typeOf: TypeOf): string[] {
  return Object.entries(node.bind ?? {}).flatMap(([name, path]) => bindProblem(node, block, name, path, typeOf) ?? [])
}
