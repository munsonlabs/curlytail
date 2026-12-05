/**
 * A tree as the rows a list draws, and where a node moves to: plain functions, so the component over them stays thin.
 * A node is read through accessors, so any shape of data will do; without them, it's `{ id, label, icon, children }`.
 */

import type { DropPosition } from '../../../types/drag'
import type { PlainNode, TreeAccessors, TreeId, TreeMove, TreeRow, TreeStep } from '../../../types/tree'

const plain = (node: unknown) => node as PlainNode

// Each takes a node of any type, so they're the default accessors for a tree of any node.
export const PLAIN_NODES = {
  idOf: (node: unknown): TreeId => plain(node).id,
  labelOf: (node: unknown): string => plain(node).label,
  iconOf: (node: unknown): string | undefined => plain(node).icon,
  childrenOf: <Node>(node: Node): Node[] => (node as { children?: Node[] }).children ?? [],
}

/**
 * The rows of the tree, depth first, leaving out what's inside a collapsed node. Each says where it is: its `parent`
 * (`null` at the top), its `index` among its `siblingCount` siblings, how many children it has, and if they're shown.
 */
export function treeRows<Node>(
  nodes: Node[],
  { collapsed = new Set(), accessors = PLAIN_NODES }: { collapsed?: Set<TreeId>; accessors?: TreeAccessors<Node> } = {},
): TreeRow<Node>[] {
  const rows: TreeRow<Node>[] = []
  const walk = (siblings: Node[], depth: number, parent: TreeId | null) =>
    siblings.forEach((node, index) => {
      const id = accessors.idOf(node)
      const children = accessors.childrenOf(node)
      const expanded = children.length > 0 && !collapsed.has(id)
      rows.push({
        id,
        label: accessors.labelOf(node),
        icon: accessors.iconOf(node),
        node,
        depth,
        parent,
        index,
        siblingCount: siblings.length,
        childCount: children.length,
        expanded,
      })
      if (expanded) walk(children, depth + 1, id)
    })
  walk(nodes, 0, null)
  return rows
}

/**
 * The ids of the nodes `id` is inside, outermost first (none at the top); nothing when it isn't in the tree.
 */
export function ancestorsOf<Node>(nodes: Node[], id: TreeId, accessors: TreeAccessors<Node> = PLAIN_NODES): TreeId[] | undefined {
  for (const node of nodes) {
    if (accessors.idOf(node) === id) return []
    const inside = ancestorsOf(accessors.childrenOf(node), id, accessors)
    if (inside) return [accessors.idOf(node), ...inside]
  }
  return undefined
}

/**
 * Where a dragged row lands on a row, from how far down it the pointer is (`fraction`, 0 at its top, 1 at its
 * bottom): before or after it, or inside it, in its middle half, when it can take children.
 */
export function landingPosition(fraction: number, nestable: boolean): DropPosition {
  if (!nestable) return fraction < 0.5 ? 'before' : 'after'
  if (fraction < 0.25) return 'before'
  if (fraction > 0.75) return 'after'
  return 'inside'
}

/**
 * The move that puts `moving` (a row) before, after or inside `target`: its new `parent` and its `index` there, counted
 * once it's been taken out of where it was. After an open row with children is before its first child, where it's
 * drawn. Nothing when it wouldn't move.
 */
export function moveTo(moving: TreeRow, target: TreeRow, position: DropPosition): TreeMove | undefined {
  if (position === 'inside') return settled(moving, { parent: target.id, index: target.childCount })
  if (position === 'after' && target.expanded) return settled(moving, { parent: target.id, index: 0 })
  return settled(moving, { parent: target.parent, index: target.index + (position === 'after' ? 1 : 0) })
}

/** The place counted without `moving` in it (one less, past where it was in the same parent), or nothing if it's where it is. */
function settled(moving: TreeRow, { parent, index }: Omit<TreeMove, 'id'>): TreeMove | undefined {
  const without = moving.parent === parent && moving.index < index ? index - 1 : index
  if (moving.parent === parent && moving.index === without) return undefined
  return { id: moving.id, parent, index: without }
}

/**
 * The move a key makes of `row`, as design tools have it: `up` and `down` past the sibling beside it, `in` to the end of
 * the sibling above (when `canNest` says it takes children), `out` to just after its parent. Nothing where it can't go.
 */
export function stepMove<Node>(
  rows: TreeRow<Node>[],
  row: TreeRow<Node>,
  direction: TreeStep,
  canNest: (node: Node) => boolean = () => true,
): TreeMove | undefined {
  const { id, parent, index } = row
  if (direction === 'up') return index > 0 ? { id, parent, index: index - 1 } : undefined
  if (direction === 'down') return index < row.siblingCount - 1 ? { id, parent, index: index + 1 } : undefined
  if (direction === 'in') {
    const above = rows.find((each) => each.parent === parent && each.index === index - 1)
    return above && canNest(above.node) ? { id, parent: above.id, index: above.childCount } : undefined
  }
  const parentRow = rows.find((each) => each.id === parent)
  return parentRow ? { id, parent: parentRow.parent, index: parentRow.index + 1 } : undefined
}

/**
 * The tree with a move made, for nodes shaped `{ id, children }`: a new list, the nodes along the way copied, the rest
 * shared. A tree of another shape makes the move in its own data.
 */
export function moveNode<Node extends { id: TreeId; children?: Node[] }>(nodes: Node[], { id, parent, index }: TreeMove): Node[] {
  let moving: Node | undefined
  const without = (list: Node[]): Node[] =>
    list.flatMap((node) => {
      if (node.id === id) {
        moving = node
        return []
      }
      return node.children ? [{ ...node, children: without(node.children) }] : [node]
    })
  const rest = without(nodes)
  if (!moving) throw new Error(`[pegboard] There's no node "${id}" to move.`)
  const found = moving
  const into = (list: Node[]) => [...list.slice(0, index), found, ...list.slice(index)]
  if (parent === null) return into(rest)
  const placed = (list: Node[]): Node[] =>
    list.map((node) => {
      if (node.id === parent) return { ...node, children: into(node.children ?? []) }
      return node.children ? { ...node, children: placed(node.children) } : node
    })
  return placed(rest)
}
