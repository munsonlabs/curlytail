/** Walking a definition's tree: every node under `root`, `root` first. */

export function walk(node, visit) {
  visit(node)
  node.children?.forEach((child) => walk(child, visit))
}

/** The node with that id under `root`, `root` included, or undefined. */
export function findNode(root, id) {
  if (root.id === id) return root
  for (const child of root.children ?? []) {
    const found = findNode(child, id)
    if (found) return found
  }
  return undefined
}

/** Every id under `node`, its own included. */
export function idsIn(node, ids = new Set()) {
  ids.add(node.id)
  node.children?.forEach((child) => idsIn(child, ids))
  return ids
}

/** The ids from `root` down to `id`, both included; empty when it isn't there. */
export function pathTo(root, id) {
  if (root.id === id) return [root.id]
  for (const child of root.children ?? []) {
    const path = pathTo(child, id)
    if (path.length) return [root.id, ...path]
  }
  return []
}

/** The node whose children include `id`, or nothing (for the root, or an id that isn't there). */
export function parentOf(root, id) {
  for (const child of root.children ?? []) {
    if (child.id === id) return root
    const found = parentOf(child, id)
    if (found) return found
  }
  return undefined
}

/**
 * A deep copy of plain JSON, for edits that change a copy rather than what they're given. Not `structuredClone`:
 * definitions often arrive as Vue proxies, which it refuses.
 */
export const clone = (value) => JSON.parse(JSON.stringify(value))
