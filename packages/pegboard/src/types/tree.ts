import type { DragItem, DropPosition } from './drag'

export type TreeId = string | number

/** A node as a tree reads it without accessors. */
export interface PlainNode {
  id: TreeId
  label: string
  icon?: string
  children?: PlainNode[]
}

/** How a node of any shape is read. */
export interface TreeAccessors<Node> {
  idOf: (node: Node) => TreeId
  labelOf: (node: Node) => string
  iconOf: (node: Node) => string | undefined
  childrenOf: (node: Node) => Node[]
}

/** A node as a list draws it: where it is in the tree, and whether its children are shown. */
export interface TreeRow<Node = unknown> {
  id: TreeId
  label: string
  icon: string | undefined
  node: Node
  depth: number
  parent: TreeId | null
  index: number
  siblingCount: number
  childCount: number
  expanded: boolean
}

/** Where a node goes: its new `parent` (`null` at the top), and its `index` there once it's been taken out. */
export interface TreeMove {
  id: TreeId
  parent: TreeId | null
  index: number
}

export type TreeStep = 'up' | 'down' | 'in' | 'out'

/** Something dragged let go on a row: what it carried, the row, and where on it. */
export interface TreeDrop {
  item: DragItem
  id: TreeId
  position: DropPosition
}
