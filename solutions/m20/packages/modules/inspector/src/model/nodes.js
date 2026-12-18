import { clone, findNode, freeId, parentOf, slug, walk } from '@curlytail/core/editing'

/**
 * A widget's nodes, edited as data: each function takes a definition and answers a new one, never changing what it's
 * given, and answers the very same one when there's nothing to do. No Vue: the Layers panel, the canvas and ⌘D all
 * call these, and a test needs nothing drawn.
 */

/** Every id in `node`, its own included. */
export function idsIn(node) {
  const ids = new Set()
  if (node) walk(node, (each) => ids.add(each.id))
  return ids
}

const indexIn = (parent, id) => (parent.children ?? []).findIndex((child) => child.id === id)

/** `node` added to `parent`'s children at `index`, else last. */
export function addNode(definition, parent, node, index) {
  const next = clone(definition)
  const target = findNode(next.root, parent)
  if (!target) return definition
  target.children ??= []
  target.children.splice(index ?? target.children.length, 0, node)
  return next
}

/**
 * A copy of a node, and all in it, right after it: `{ definition, id }`, the copy's id. Every node in the copy gets an
 * id of its own, as `title-2`: two nodes of one id would be one node to a variant's overrides, to the canvas and to
 * validation.
 */
export function duplicateNode(definition, id) {
  const parent = parentOf(definition.root, id)
  const original = findNode(definition.root, id)
  if (!parent || !original) return { definition, id }
  const taken = idsIn(definition.root)
  const twin = clone(original)
  walk(twin, (node) => {
    node.id = freeId(taken, slug(node.id.replace(/-\d+$/, '')) || 'node')
    taken.add(node.id)
  })
  return { definition: addNode(definition, parent.id, twin, indexIn(parent, id) + 1), id: twin.id }
}

/** A definition without a node and all in it, nor any variant's overrides of them. The root stays: a widget has one. */
export function removeNode(definition, id) {
  const next = clone(definition)
  const parent = parentOf(next.root, id)
  if (!parent) return definition
  const gone = idsIn(findNode(next.root, id))
  parent.children = parent.children.filter((child) => child.id !== id)
  for (const variant of next.variants ?? []) {
    const overrides = variant.overrides ?? {}
    for (const each of gone) delete overrides[each]
    for (const override of Object.values(overrides)) if (override.order) override.order = override.order.filter((each) => !gone.has(each))
    if (variant.overrides && !Object.keys(variant.overrides).length) delete variant.overrides
  }
  return next
}

const isInside = (root, ancestor, id) => {
  const outer = findNode(root, ancestor)
  return !!outer && !!findNode(outer, id)
}

/** A node moved into `parent` at `index` (counted without it). Never into itself, and never the root. */
export function moveNode(definition, id, parent, index) {
  const node = findNode(definition.root, id)
  if (!node || id === definition.root.id || isInside(definition.root, id, parent)) return definition
  const without = clone(definition)
  const from = parentOf(without.root, id)
  from.children = from.children.filter((child) => child.id !== id)
  return addNode(without, parent, clone(node), index)
}
