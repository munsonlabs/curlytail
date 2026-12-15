import type { TreeNode } from '../types'

/** Root first. */
export function walk(node: TreeNode, visit: (node: TreeNode) => void): void {
  visit(node)
  node.children?.forEach((child) => walk(child, visit))
}

export function findNode(root: TreeNode, id: string): TreeNode | undefined {
  if (root.id === id) return root
  for (const child of root.children ?? []) {
    const found = findNode(child, id)
    if (found) return found
  }
  return undefined
}

export function parentOf(root: TreeNode, id: string): TreeNode | undefined {
  for (const child of root.children ?? []) {
    if (child.id === id) return root
    const found = parentOf(child, id)
    if (found) return found
  }
  return undefined
}

/** The ids from the root down to the node, both included; empty when it isn't there. */
export function pathTo(root: TreeNode, id: string): string[] {
  if (root.id === id) return [root.id]
  for (const child of root.children ?? []) {
    const path = pathTo(child, id)
    if (path.length) return [root.id, ...path]
  }
  return []
}

// Through JSON, not structuredClone: a definition often arrives as a Vue proxy, which structuredClone refuses.
export const clone = <Value>(value: Value): Value => JSON.parse(JSON.stringify(value))
