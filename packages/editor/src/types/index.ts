import type { Definition, Kit, Problem, Scheme, SchemePreference, TreeNode } from '@curlytail/core'
import type { BaseMenuItem, Notify, Zoom } from '@curlytail/pegboard'
import type { DockPanel, useDocks } from '@curlytail/pegboard/docks'
import type { JsonEditorExposed } from '@munsonlabs/jsonpad'
import type { FrameMode } from '../canvas/options'
import type { LoggedCall } from '../canvas/useReader'

export interface StudioProps {
  kit: Kit
  widgets?: readonly Definition[]
  selectedId?: string
  samples?: readonly unknown[]
  context?: Record<string, unknown>
}

export interface StudioEmit {
  (event: 'update:widgets', widgets: readonly Definition[]): void
  (event: 'update:selectedId', id: string | undefined): void
  (event: 'update:samples', samples: readonly unknown[]): void
}

export interface StudioSetup {
  emit?: StudioEmit
  panels?: DockPanel[]
}

export type Edit = Definition | ((draft: Definition) => void)

export type Pointer = 'select' | 'try'

export type VariantChoice = 'auto' | 'base' | (string & {})

export type Docks = ReturnType<typeof useDocks>

export interface Frame {
  key: string
  label: string
  icon: string
  width: number
  scheme: Scheme
  data: unknown
  variant: string | undefined
  focused: boolean
  focus(): void
}

export type { FrameMode, LoggedCall }

export interface Studio {
  readonly props: StudioProps
  readonly kit: Kit
  readonly widgets: readonly Definition[]
  readonly selectedId: string | undefined
  readonly selected: Definition | undefined
  node: string | undefined
  readonly selectedNode: TreeNode | undefined
  hovered: string | undefined
  pointer: Pointer
  canvas: HTMLElement | undefined
  variant: VariantChoice
  readonly pinned: string | undefined
  readonly samples: readonly unknown[]
  readonly previews: readonly unknown[]
  readonly sample: unknown
  focusSample(data: unknown): void
  width: number
  scheme: SchemePreference
  frameMode: FrameMode
  readonly frames: Frame[]
  drawnWith: Record<string, string>
  zoom: Zoom
  readonly scale: number
  fitScale: number
  readonly zoomMenu: BaseMenuItem[][]
  readonly context: Record<string, unknown>
  readonly readerContext: Record<string, unknown> | undefined
  readonly readerKit: Kit
  readonly actionsLog: LoggedCall[]
  clearActionsLog(): void
  readonly issues: Problem[]
  readonly shadowed: ReadonlyMap<string, Definition>
  changed: string[]
  compact: number
  bottomCompact: number
  readonly text: string
  readonly parseError: string
  readonly canUndo: boolean
  readonly canRedo: boolean
  jsonBox: JsonEditorExposed | undefined
  readonly docks: Docks
  readonly notify: Notify
  select(id: string | undefined): void
  selectNode(id: string | undefined): void
  apply(edit: Edit): void
  edit(text: string): void
  undo(): void
  redo(): void
  setWidgets(widgets: readonly Definition[]): void
  setSamples(samples: readonly unknown[]): void
  moveWidget(by: number): void
  removeWidget(): void
  shown(id: string): boolean
  showPanel(id: string): void
  togglePanel(id: string): void
  showInJson(id: string): Promise<void>
}
