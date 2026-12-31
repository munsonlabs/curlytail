import type { Definition, IconSet, Kit, Problem, Scheme, SchemePreference, TokenValues, TreeNode, ValueInScope } from '@curlytail/core'
import type { Component } from 'vue'
import type { BaseColour, BaseMenuItem, Notify, PaletteGroup, Shortcut, ShortcutGroup, Zoom } from '@curlytail/pegboard'
import type { GuidedTour, GuidedTourStep } from '@curlytail/pegboard/tour'
import type { DockPanel, useDocks } from '@curlytail/pegboard/docks'
import type { JsonEditorExposed } from '@curlytail/pegboard/json'
import type { FrameMode } from '../canvas/options'
import type { EditorMode } from '../shell/editorModes'
import type { LoggedCall } from '../canvas/useReader'
import type { AnswerPath } from '../fetch/answerPaths'
import type { ThemeScope } from '../state/useLook'
import type { ServiceOf, StudioServices } from './services'

export interface EditorProps {
  kit: Kit
  widgets?: readonly Definition[]
  selectedId?: string
  selectedNode?: string
  samples?: readonly unknown[]
  context?: Record<string, unknown>
  plugins?: readonly EditorPlugin[]
  // The guided tour on a first visit, once the person is idle; on unless `false`.
  tour?: boolean
  vars?: TokenValues
  icons?: IconSet
  // The widgets a page around them draws by name, which stay: `{ <widget>: <its part's name> }`.
  kept?: Record<string, string>
  // The mode it opens in, picked by the page; without one, the mode last picked in this browser.
  mode?: EditorMode
}

export type PartName = 'bottomBar' | 'bottom' | 'toolbarStart' | 'toolbar' | 'overlays' | 'themeTools'

export type PluginPart = Component | PluginPartWith

export interface PluginPartWith {
  component: Component
  props?: Record<string, unknown> | ((editor: Editor) => Record<string, unknown>)
  show?: (editor: Editor) => boolean
  menu?: (editor: Editor) => BaseMenuItem
}

// The widgets a plugin marks in the widget list, what it says beside each, and a line it says under the list.
export interface WidgetMarks {
  marked: readonly string[]
  label?: string
  note?: string
}

export interface PluginGifts {
  panels: EditorPanel
  widgetMenu: BaseMenuItem
  widgetMarks: WidgetMarks
  commands: PaletteGroup
  shortcuts: ShortcutGroup
  tour: GuidedTourStep
}

export interface ShownPart {
  key: string
  component: Component
  props: Record<string, unknown>
  menu?: (editor: Editor) => BaseMenuItem
}

// One marked `full` is Full's, left out while the editor is Simple.
export interface EditorPanel extends DockPanel {
  full?: boolean
  /** The id of a panel it takes the place of, left out while this one's given. */
  replaces?: string
  /** `false`: no button in the bottom bar or ⌘K, and no key; it opens itself. */
  button?: boolean
  /** A button of its own in the bottom bar, for a panel used all the time, rather than a row in its Panels menu. */
  bar?: boolean
}

export interface EditorPlugin extends Partial<Record<PartName, PluginPart[]>> {
  name: string
  panels?: EditorPanel[]
  widgetMenu?: (editor: Editor) => BaseMenuItem[]
  widgetMarks?: (editor: Editor) => WidgetMarks | undefined
  commands?: (editor: Editor) => PaletteGroup[]
  shortcuts?: ShortcutGroup[]
  tour?: (editor: Editor) => GuidedTourStep[]
  setup?: (editor: Editor) => void
  provides?: Partial<StudioServices>
}

export interface EditorEmit {
  (event: 'update:widgets', widgets: readonly Definition[]): void
  (event: 'update:selectedId', id: string | undefined): void
  (event: 'update:samples', samples: readonly unknown[]): void
  (event: 'update:vars', vars: TokenValues): void
  (event: 'update:icons', icons: IconSet): void
}

export interface EditorSetup {
  emit?: EditorEmit
  panels?: EditorPanel[]
}

export type Edit = Definition | ((draft: Definition) => void)

// `record: false` makes no undo step; `tell: false` draws the edit without telling the app, so it isn't saved.
export interface ApplyOptions {
  record?: boolean
  tell?: boolean
  // Other widgets the change rewrites too, as a block moved from one to the open one: one undo puts them all back.
  alongside?: readonly Definition[]
}

export type Pointer = 'select' | 'try'

export interface DrawnWidth {
  label: string
  value: number
}

// What an edit is, as a guard is asked about it: another widget opened, or any change to the widgets, samples or look.
export type EditKind = 'open' | 'change'

export type VariantChoice = 'auto' | 'base' | 'follow' | (string & {})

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

export type { EditorMode, FrameMode, LoggedCall }

export interface Editor {
  readonly props: EditorProps
  readonly kit: Kit
  readonly vars: TokenValues
  setVars(vars: TokenValues): void
  readonly icons: IconSet
  setIcons(icons: IconSet): void
  themeScope: ThemeScope
  readonly widgets: readonly Definition[]
  readonly selectedId: string | undefined
  readonly selected: Definition | undefined
  node: string | undefined
  readonly selectedNode: TreeNode | undefined
  hovered: string | undefined
  pointer: Pointer
  mode: EditorMode
  readonly simple: boolean
  canvas: HTMLElement | undefined
  // How far up the canvas a part over the bottom bar covers it, in px (a plugin's prompt, say): the frames clear it.
  coveredBottom: number
  // By widget id, the widths a page draws it at, named for where (a plugin's, as a webview's page says them): the canvas
  // offers them beside its own.
  drawnWidths: Record<string, DrawnWidth[]>
  variant: VariantChoice
  readonly pinned: string | undefined
  readonly samples: readonly unknown[]
  readonly previews: readonly unknown[]
  readonly sample: unknown
  focusSample(data: unknown): void
  width: number
  scheme: SchemePreference
  frameMode: FrameMode
  // The kit's theme the canvas draws with (its first when none is picked), of `themes`, those it can pick.
  theme: string | undefined
  readonly themes: { label: string; value: string }[]
  readonly frames: Frame[]
  drawnWith: Record<string, string>
  zoom: Zoom
  readonly scale: number
  readonly context: Record<string, unknown>
  readonly readerContext: Record<string, unknown> | undefined
  readonly issues: Problem[]
  readonly shadowed: ReadonlyMap<string, Definition>
  readonly kept: Record<string, string>
  // How far the top bars, and the bottom one, have folded to fit: what a plugin's part in either reads to fold with it.
  compact: number
  bottomCompact: number
  readonly text: string
  readonly parseError: string
  readonly canUndo: boolean
  readonly canRedo: boolean
  readonly docks: Docks
  readonly notify: Notify
  readonly open: { palette: boolean; shortcuts: boolean; newWidget: boolean; import: boolean; export: boolean; match: boolean; variants: boolean }
  tour: GuidedTour | undefined
  service: ServiceOf
  shownParts(part: PartName): ShownPart[]
  fromPlugins<Key extends keyof PluginGifts>(key: Key): PluginGifts[Key][]
  resetDocks(): void
  select(id: string | undefined): void
  selectNode(id: string | undefined): void
  apply(edit: Edit, options?: ApplyOptions): void
  edit(text: string): void
  undo(): void
  redo(): void
  setWidgets(widgets: readonly Definition[]): void
  setSamples(samples: readonly unknown[]): void
  moveWidget(by: number): void
  addWidget(widget: Definition): void
  importWidgets(widgets: readonly Definition[]): void
  removeWidget(): void
  shown(id: string): boolean
  showPanel(id: string): void
  togglePanel(id: string): void
  showInJson(id: string): Promise<void>
  setTried(widget: string, name: string, paths: AnswerPath[]): void
  // Asked before each edit, which it refuses by answering false (a plugin's answer waiting to be kept); answers how to stop.
  guardEdits(guard: (edit: EditKind) => boolean): () => void
  valuesAt(kit: Kit, definition: Definition, nodeId: string): ValueInScope[]
}

// The editor's own parts read this too: the shell's state, which no plugin relies on.
export interface EditorState extends Editor {
  readonly following: boolean
  readonly drawnIds: string[]
  fitScale: number
  readonly zoomMenu: BaseMenuItem[][]
  readonly zoomShortcuts: Shortcut[]
  readonly readerKit: Kit
  readonly actionsLog: LoggedCall[]
  clearActionsLog(): void
  // What the panels cover of the canvas at each side, in px: the frames and the bottom bar are centred on what's left.
  readonly coveredSides: { start: number; end: number }
  jsonBox: JsonEditorExposed | undefined
}

export interface LibraryLook {
  vars: TokenValues
  icons: IconSet
}

export interface LookClient {
  theme(library: string): Promise<unknown>
  icons(library: string): Promise<unknown>
}

export interface DraftStatus {
  label: string
  color: BaseColour
}
