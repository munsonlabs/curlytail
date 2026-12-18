import type { Definition, NodeOverride, TreeNode, Variant } from '../types'
import { STATES } from './states'

export const BASE_VARIANT = 'base'

export function findVariant(definition: Definition, id: string | undefined): Variant | undefined {
  if (!id || id === BASE_VARIANT) return undefined
  return definition.variants?.find((variant) => variant.id === id)
}

// What a widget draws in: one variant's id, or one of each group's, separated by spaces.
export const variantIds = (active: string | undefined): string[] => (active ?? '').split(/\s+/).filter((id) => id && id !== BASE_VARIANT)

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

// What an override merges key by key into its node; the three-way merge compares them key by key too.
export const OVERRIDE_FIELDS = ['props', 'bind', 'style', 'bindStyle', ...STATES] as const

// Always a copy: applyVariant gives it new children, which must never reach the base.
function applyOverride(node: TreeNode, override: NodeOverride | undefined): TreeNode {
  const next: TreeNode = { ...node }
  for (const key of OVERRIDE_FIELDS) {
    const over = override?.[key]
    if (!over) continue
    const merged = mergeNullable<unknown>(node[key], over)
    if (merged) Object.assign(next, { [key]: merged })
    else delete next[key]
  }
  if (override?.styleWhen === null) delete next.styleWhen
  else if (override?.styleWhen) next.styleWhen = override.styleWhen
  return next
}

function applyOne(definition: Definition, variant: Variant): Definition {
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
  const drawn: Definition = { ...definition, root: visit(definition.root)! }
  if (variant.vars) drawn.vars = { ...definition.vars, ...variant.vars }
  return drawn
}

// Each in the definition's order, a later one's overrides over an earlier's, whatever order they're named in.
export function applyVariant(definition: Definition, active: string): Definition {
  const named = variantIds(active)
  const applied = (definition.variants ?? []).filter((variant) => named.includes(variant.id))
  if (!applied.length) return definition
  const { variants: _variants, ...rest } = definition
  return applied.reduce(applyOne, rest)
}
