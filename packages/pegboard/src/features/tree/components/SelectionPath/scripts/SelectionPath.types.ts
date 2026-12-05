import type { TreeId } from '../../../../../types/tree'

export interface Crumb {
  id: TreeId
  label: string
  icon?: string
}

/** A path folded to fit: the first crumb, the last ones, and those between them hidden in a menu. */
export interface FoldedPath {
  start: Crumb[]
  hidden: Crumb[]
  end: Crumb[]
}

export interface SelectionPathProps<Node> {
  path?: Crumb[]
  nodes?: Node[]
  idOf?: (node: Node) => TreeId
  labelOf?: (node: Node) => string
  iconOf?: (node: Node) => string | undefined
  childrenOf?: (node: Node) => Node[]
  max?: number
  label?: string
  ui?: { list?: string; item?: string; crumb?: string; icon?: string; label?: string; chevron?: string }
}
