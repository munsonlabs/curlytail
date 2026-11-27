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
