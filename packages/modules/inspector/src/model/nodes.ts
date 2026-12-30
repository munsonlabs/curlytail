import type { Definition, Kit, TreeNode } from '@curlytail/core'
import { clone, findNode, freeId, parentOf, slug, walk } from '@curlytail/core/editing'
import { fitsIn } from './fits'
import type { Edited, Place, DropPosition } from '../types'

export function idsIn(node: TreeNode | undefined): Set<string> {
  const ids = new Set<string>()
  if (node) walk(node, (each) => ids.add(each.id))
  return ids
}

const freshId = (taken: ReadonlySet<string>, base: string) => freeId(taken, slug(base) || 'node')

// Each id in `node` taken afresh among `taken`, as a duplicate's are, or only those `taken` has, as a node moved in.
function freeIdsIn(node: TreeNode, taken: Set<string>, { onlyTaken = false } = {}) {
  walk(node, (each) => {
    if (!onlyTaken || taken.has(each.id)) each.id = freshId(taken, each.id.replace(/-\d+$/, ''))
    taken.add(each.id)
  })
}

const indexIn = (parent: TreeNode, id: string) => (parent.children ?? []).findIndex((child) => child.id === id)

const withSlot = (node: TreeNode, slot: string | undefined): TreeNode => (slot ? { ...node, slot } : node)

export function newNode(kit: Kit, definition: Definition, type: string, props?: Record<string, unknown>): TreeNode {
  const node: TreeNode = { id: freshId(idsIn(definition.root), type), type, ...(props && { props: { ...props } }) }
  if (kit.blocks[type]?.container) node.children = []
  return node
}

// Inside `to`, or beside it in its parent, where it takes that one's slot; nothing where `to` has no parent.
export function placeAt(definition: Definition, node: TreeNode, to: string, position: DropPosition): Definition | undefined {
  if (position === 'inside') return addNode(definition, to, node)
  const parent = parentOf(definition.root, to)
  if (!parent) return undefined
  return addNode(definition, parent.id, withSlot(node, findNode(definition.root, to)?.slot), indexIn(parent, to) + (position === 'after' ? 1 : 0))
}

export function addNode(definition: Definition, parent: string, node: TreeNode, index?: number): Definition {
  const next = clone(definition)
  const target = findNode(next.root, parent)
  if (!target) return definition
  target.children ??= []
  target.children.splice(index ?? target.children.length, 0, node)
  return next
}

// A block the slots wouldn't take inside what's selected goes after it instead, or nowhere.
export function placeFor(kit: Kit, definition: Definition, id: string | undefined, type: string): Place | undefined {
  const node = id ? findNode(definition.root, id) : undefined
  if (!node)
    return fitsIn(kit, definition, definition.root.id, undefined, type)
      ? { parent: definition.root.id, index: definition.root.children?.length ?? 0 }
      : undefined
  if (kit.blocks[node.type]?.container && fitsIn(kit, definition, node.id, undefined, type))
    return { parent: node.id, index: node.children?.length ?? 0 }
  const parent = parentOf(definition.root, node.id)
  if (!parent || !fitsIn(kit, definition, parent.id, node.slot, type)) return undefined
  return { parent: parent.id, index: indexIn(parent, node.id) + 1, ...(node.slot && { slot: node.slot }) }
}

// With no parent, after is inside.
export function addBeside(kit: Kit, definition: Definition, id: string, type: string, where: 'inside' | 'after', slot?: string): Edited {
  const node = newNode(kit, definition, type)
  const target = findNode(definition.root, id)
  const parent = parentOf(definition.root, id)
  if (!target) return { definition, id }
  if (where === 'inside' || !parent) return { definition: addNode(definition, id, withSlot(node, slot)), id: node.id }
  return { definition: addNode(definition, parent.id, withSlot(node, target.slot), indexIn(parent, id) + 1), id: node.id }
}

export function wrapInStack(definition: Definition, id: string): Edited {
  const next = clone(definition)
  const parent = parentOf(next.root, id)
  const index = parent ? indexIn(parent, id) : -1
  if (!parent || index < 0) return { definition, id }
  const { slot, ...node } = parent.children![index]!
  const stack: TreeNode = { id: freshId(idsIn(next.root), 'stack'), type: 'Stack', ...(slot && { slot }), children: [node] }
  parent.children!.splice(index, 1, stack)
  return { definition: next, id: stack.id }
}

export function removeNode(definition: Definition, id: string): Definition {
  const next = clone(definition)
  const parent = parentOf(next.root, id)
  if (!parent) return definition
  const gone = idsIn(findNode(next.root, id))
  parent.children = parent.children!.filter((child) => child.id !== id)
  for (const variant of next.variants ?? []) {
    const overrides = variant.overrides ?? {}
    for (const each of gone) delete overrides[each]
    for (const override of Object.values(overrides)) if (override.order) override.order = override.order.filter((each) => !gone.has(each))
    if (variant.overrides && !Object.keys(variant.overrides).length) delete variant.overrides
  }
  return next
}

export function duplicateNode(definition: Definition, id: string): Edited {
  const parent = parentOf(definition.root, id)
  const original = findNode(definition.root, id)
  if (!parent || !original) return { definition, id }
  const twin = clone(original)
  freeIdsIn(twin, idsIn(definition.root))
  return { definition: addNode(definition, parent.id, twin, indexIn(parent, id) + 1), id: twin.id }
}

export const isInside = (root: TreeNode, ancestor: string, id: string): boolean => {
  const outer = findNode(root, ancestor)
  return !!outer && !!findNode(outer, id)
}

// `index` is counted without the node; `slot` is a named one, `null` the default, or left out to keep its own in the
// same parent (another parent's slots aren't its old one's).
export function moveNode(definition: Definition, id: string, parent: string, index?: number, slot?: string | null): Definition {
  const node = findNode(definition.root, id)
  if (!node || id === definition.root.id || isInside(definition.root, id, parent)) return definition
  const without = clone(definition)
  const from = parentOf(without.root, id)!
  from.children = from.children!.filter((child) => child.id !== id)
  const { slot: had, ...moved } = clone(node)
  const kept = slot === undefined ? (from.id === parent ? had : undefined) : slot
  return addNode(without, parent, withSlot(moved, kept ?? undefined), index)
}

export function setSlot(definition: Definition, id: string, slot: string | undefined): Definition {
  if ((findNode(definition.root, id)?.slot || undefined) === (slot || undefined)) return definition
  const next = clone(definition)
  const node = findNode(next.root, id)
  if (!node) return definition
  if (slot) node.slot = slot
  else delete node.slot
  return next
}

export interface MovedAcross {
  from: Definition
  to: Definition
  id: string
}

// A node taken out of one widget and put in another by `target`: its ids made free there, and its variant overrides
// left behind, as a widget's variants are its own. A widget's root never leaves it.
export function moveAcross(from: Definition, to: Definition, id: string, target: string, position: DropPosition): MovedAcross | undefined {
  const moving = findNode(from.root, id)
  if (!moving || id === from.root.id) return undefined
  const copy = clone(moving)
  delete copy.slot
  freeIdsIn(copy, idsIn(to.root), { onlyTaken: true })
  const placed = placeAt(to, copy, target, position)
  return placed && { from: removeNode(from, id), to: placed, id: copy.id }
}
