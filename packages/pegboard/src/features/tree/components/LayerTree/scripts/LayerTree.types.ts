import type { DragItem, DropPosition } from '../../../../../types/drag'
import type { TreeId, TreeMove, TreeStep } from '../../../../../types/tree'

export interface TreeKeyAction {
  select?: TreeId
  expand?: TreeId
  collapse?: TreeId
  move?: TreeStep
}

export interface TreeLanding {
  id: TreeId
  position: DropPosition
  place?: TreeMove
}

export interface TreeRename {
  id: TreeId
  label: string
}

/** Classes for a `LayerTree` row's parts, by their `data-slot`. */
export interface LayerTreeUi {
  row?: string
  toggle?: string
  icon?: string
  label?: string
  input?: string
  actions?: string
}

export interface LayerTreeProps<Node> {
  nodes: Node[]
  idOf?: (node: Node) => TreeId
  labelOf?: (node: Node) => string
  iconOf?: (node: Node) => string | undefined
  childrenOf?: (node: Node) => Node[]
  canNest?: (node: Node) => boolean
  canMove?: (node: Node) => boolean
  renamable?: boolean
  itemOf?: (node: Node) => DragItem | undefined
  landingOf?: (item: DragItem, node: Node, fraction: number) => DropPosition | undefined
  label?: string
  ui?: LayerTreeUi
}
