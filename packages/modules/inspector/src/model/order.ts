import type { Definition, Kit, TreeNode } from '@curlytail/core'
import { clone, findNode, parentOf } from '@curlytail/core/editing'
import { overrideOf } from './fields'
import { moveNode } from './nodes'

export function childrenIn(definition: Definition, variant: string | undefined, node: TreeNode): TreeNode[] {
  const order = overrideOf(definition, variant, node.id)?.order
  if (!order?.length || !node.children) return node.children ?? []
  const rank = new Map(order.map((id, at) => [id, at]))
  const rankOf = (child: TreeNode) => rank.get(child.id) ?? order.length
  return [...node.children].sort((a, b) => rankOf(a) - rankOf(b))
}

// A variant's `order` names the ids it puts first, so the base keeps its own order.
export function reorderInVariant(definition: Definition, variant: string, id: string, index: number): Definition {
  const parent = parentOf(definition.root, id)
  if (!parent) return definition
  const ordered = childrenIn(definition, variant, parent)
    .map((child) => child.id)
    .filter((each) => each !== id)
  ordered.splice(index, 0, id)
  const next = clone(definition)
  const found = next.variants?.find((each) => each.id === variant)
  if (!found) return definition
  found.overrides ??= {}
  found.overrides[parent.id] = { ...found.overrides[parent.id], order: ordered }
  return next
}

// In a variant a node only moves among its siblings: structure is the base's, the same in every variant.
export function moveTo(definition: Definition, variant: string | undefined, id: string, parent: string, index: number): Definition {
  if (!variant) return moveNode(definition, id, parent, index)
  return parentOf(definition.root, id)?.id === parent ? reorderInVariant(definition, variant, id, index) : definition
}

function siblingsOf(definition: Definition, variant: string | undefined, id: string) {
  const parent = parentOf(definition.root, id)
  if (!parent) return undefined
  const slot = findNode(definition.root, id)?.slot
  const siblings = childrenIn(definition, variant, parent).filter((child) => child.slot === slot)
  return { parent, siblings, index: siblings.findIndex((child) => child.id === id) }
}

// Up or down among the siblings in its slot, past whatever's in another slot between them.
export function moveBy(definition: Definition, variant: string | undefined, id: string, by: number): Definition {
  const at = siblingsOf(definition, variant, id)
  const neighbour = at?.siblings[at.index + by]
  if (!at || !neighbour) return definition
  const others = childrenIn(definition, variant, at.parent)
    .map((child) => child.id)
    .filter((each) => each !== id)
  const to = others.indexOf(neighbour.id) + (by > 0 ? 1 : 0)
  return variant ? reorderInVariant(definition, variant, id, to) : moveNode(definition, id, at.parent.id, to)
}

export function indentTarget(kit: Kit, definition: Definition, id: string): TreeNode | undefined {
  const at = siblingsOf(definition, undefined, id)
  const above = at?.siblings[at.index - 1]
  return above && kit.blocks[above.type]?.container ? above : undefined
}

export function indentNode(kit: Kit, definition: Definition, id: string): Definition {
  const into = indentTarget(kit, definition, id)
  return into ? moveNode(definition, id, into.id, into.children?.length ?? 0) : definition
}

export const canOutdent = (definition: Definition, id: string): boolean => {
  const parent = parentOf(definition.root, id)
  return !!parent && !!parentOf(definition.root, parent.id)
}

export function outdentNode(definition: Definition, id: string): Definition {
  const parent = parentOf(definition.root, id)
  const grand = parent && parentOf(definition.root, parent.id)
  if (!parent || !grand) return definition
  const index = grand.children!.findIndex((child) => child.id === parent.id) + 1
  return moveNode(definition, id, grand.id, index, parent.slot ?? null)
}

export const nodesIn = (root: TreeNode, depth = 0): { node: TreeNode; depth: number }[] => [
  { node: root, depth },
  ...(root.children ?? []).flatMap((child) => nodesIn(child, depth + 1)),
]
