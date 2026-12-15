import type { Definition, Kit, Problem, TreeNode } from '@curlytail/core'

export interface StudioOptions {
  kit: Kit
  widgets?: readonly Definition[]
  selectedId?: string
}

export type Edit = Definition | ((draft: Definition) => void)

export interface Studio {
  readonly kit: Kit
  readonly widgets: readonly Definition[]
  readonly selectedId: string | undefined
  readonly selected: Definition | undefined
  readonly node: string | undefined
  readonly selectedNode: TreeNode | undefined
  readonly issues: Problem[]
  readonly canUndo: boolean
  readonly canRedo: boolean
  select(id: string): void
  selectNode(id: string | undefined): void
  apply(edit: Edit): void
  undo(): void
  redo(): void
}

export type DefinitionRead = { definition: Definition; error?: undefined } | { definition?: undefined; error: string }
