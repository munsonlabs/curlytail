import type { Definition, NodeOverride, TreeNode, Variant } from '../types'

export const BASE_VARIANT = 'base'

export function findVariant(definition: Definition, id: string | undefined): Variant | undefined {
  if (!id || id === BASE_VARIANT) return undefined
  return definition.variants?.find((variant) => variant.id === id)
}

function mergeNullable<Value>(base: Record<string, Value> | undefined, over: Record<string, Value | null>): Record<string, Value> | undefined {
  const merged = { ...base }
  for (const [key, value] of Object.entries(over)) {
    if (value === null) delete merged[key]
    else merged[key] = value
  }
  return Object.keys(merged).length ? merged : undefined
}

function sortChildren(children: readonly TreeNode[], order: readonly string[] | undefined): readonly TreeNode[] {
  if (!order?.length) return children
  const rank = new Map(order.map((id, i) => [id, i]))
  const rankOf = (node: TreeNode) => rank.get(node.id) ?? order.length
  return [...children].sort((a, b) => rankOf(a) - rankOf(b))
}

// Always a copy: applyVariant gives it new children, which must never reach the base.
function applyOverride(node: TreeNode, override: NodeOverride | undefined): TreeNode {
  const { props, bind, ...rest } = node
  const next: TreeNode = { ...rest }
  const nextProps = override?.props ? mergeNullable(props, override.props) : props
  const nextBind = override?.bind ? mergeNullable(bind, override.bind) : bind
  if (nextProps) next.props = nextProps
  if (nextBind) next.bind = nextBind
  return next
}

export function applyVariant(definition: Definition, id: string): Definition {
  const variant = findVariant(definition, id)
  if (!variant) return definition
  const overrides = variant.overrides ?? {}

  // The root is never hidden: showing nothing is the app's call, not a variant's.
  const visit = (node: TreeNode): TreeNode | undefined => {
    const override = overrides[node.id]
    if (override?.hidden && node !== definition.root) return undefined
    const next = applyOverride(node, override)
    if (node.children)
      next.children = sortChildren(node.children, override?.order)
        .map(visit)
        .filter((child): child is TreeNode => child !== undefined)
    return next
  }

  const { variants: _variants, ...rest } = definition
  const drawn: Definition = { ...rest, root: visit(definition.root)! }
  if (variant.vars) drawn.vars = { ...definition.vars, ...variant.vars }
  return drawn
}
