import { PLAIN_NODES, ancestorsOf, treeRows } from '../../../scripts/treeRows'
import type { TreeAccessors, TreeId } from '../../../../../types/tree'
import type { Crumb, FoldedPath } from './SelectionPath.types'

/**
 * The way from the top of a tree to the node `id`, outermost first and the node last: each a crumb, with its label and
 * icon. Nothing when it isn't in the tree.
 */
export function pathTo<Node>(nodes: Node[], id: TreeId | undefined, accessors: TreeAccessors<Node> = PLAIN_NODES): Crumb[] {
  if (id === undefined) return []
  const ancestors = ancestorsOf(nodes, id, accessors)
  if (!ancestors) return []
  const rows = new Map(treeRows(nodes, { accessors }).map((row) => [row.id, row]))
  return [...ancestors, id].map((each) => {
    const row = rows.get(each)
    return { id: each, label: row?.label ?? String(each), icon: row?.icon }
  })
}

/**
 * A path folded to `max` crumbs: the first, then the last ones, and those between them `hidden` (for a menu). One
 * that fits is all `start`; `max` is at least two, the top and the node.
 */
export function foldPath(crumbs: Crumb[], max: number): FoldedPath {
  const room = Math.max(2, Math.floor(max))
  if (crumbs.length <= room) return { start: crumbs, hidden: [], end: [] }
  // One place goes to the menu of what's hidden.
  const ending = Math.max(1, room - 2)
  return { start: crumbs.slice(0, 1), hidden: crumbs.slice(1, crumbs.length - ending), end: crumbs.slice(crumbs.length - ending) }
}

/** About what a crumb takes: its icon, gap and chevron, and its label, at most 8rem. */
const crumbWidth = (crumb: Crumb) => 34 + Math.min(128, String(crumb.label ?? '').length * 7.5)
const MENU_PX = 40

/**
 * How many crumbs `width` px has room for, as `foldPath` counts them (the menu of the hidden as one): all of them when
 * they fit, otherwise the first and as many of the last as fit beside the menu.
 */
export function crumbsThatFit(crumbs: Crumb[], width: number): number {
  const widths = crumbs.map(crumbWidth)
  if (widths.reduce((sum, each) => sum + each, 0) <= width) return crumbs.length
  let used = widths[0] + MENU_PX
  let ending = 0
  for (let index = crumbs.length - 1; index > 0 && used + widths[index] <= width; index -= 1) {
    used += widths[index]
    ending += 1
  }
  return Math.max(1, ending) + 2
}
