import type { Component, ComputedRef, Ref, ShallowRef } from 'vue'

export interface TreeNode {
  id: string
  type: string
  props?: Record<string, unknown>
  bind?: Record<string, string>
  on?: Record<string, ActionBinding>
  if?: Test
  slot?: string
  children?: TreeNode[]
  style?: StyleValues
  bindStyle?: Record<string, string>
  hover?: StyleValues
  pressed?: StyleValues
  focus?: StyleValues
  styleWhen?: StyleRule[]
}

export type StyleValues = Record<string, string | number>

export interface StyleRule {
  if: Test
  style: StyleValues
}

export type StateValues = Record<string, boolean | number | string>

export type ConditionOp = 'equals' | 'in' | 'includes' | 'includesAny' | 'exists'

export interface Condition {
  path: string
  op: ConditionOp
  value?: unknown
}

export interface AnyTest {
  any: Test[]
}

export interface AllTest {
  all: Test[]
}

export type Test = string | Condition | AnyTest | AllTest

export type ActionBinding = string | ParsedAction

export interface ParsedAction {
  action: string
  arg?: string
}

export interface Definition {
  version: number
  id: string
  name?: string
  kind?: 'component'
  props?: Record<string, ComponentProp>
  match?: Test[]
  root: TreeNode
  vars?: TokenValues
  // Its colours are meant to look the same light or dark (an always-dark video tile): no warning that they won't follow.
  fixedColors?: boolean
  variants?: Variant[]
  fetch?: Record<string, FetchSpec>
  state?: StateValues
  requires?: string[]
  // Kept in the studio's drafts only: a publication leaves it out.
  template?: TemplateOrigin
}

export interface TemplateOrigin<Item = Definition> {
  // The template's widget or layout's id, and a fingerprint of it as it was copied.
  id: string
  fingerprint: string
  // The copy as it was made, which tells a copy edited since from one left as it was.
  base: Item
}

export type Templated = Definition | LayoutDefinition

export type TemplateUpdate<Item extends Templated = Definition> = { gone: true } | { gone: false; now: Item; edited: boolean }

export type TemplateSide = 'template' | 'library'

export interface TemplateChange {
  kind: 'added' | 'removed' | 'moved' | 'changed'
  node?: string
  variant?: string
  field?: string
  says: string
}

export interface TemplateClash {
  id: string
  kind: 'removed' | 'moved' | 'changed'
  node?: string
  variant?: string
  field?: string
  says: string
  template: string
  library: string
}

export interface TemplateComparison {
  template: TemplateChange[]
  library: TemplateChange[]
  clashes: TemplateClash[]
}

export interface TemplateMerge {
  definition: Definition
  unpicked: TemplateClash[]
  errors: Problem[]
}

export interface LayoutTemplateMerge {
  layout: LayoutDefinition
  unpicked: TemplateClash[]
  errors: LayoutProblem[]
}

// The template's look as a library last took it: each token's value, by its CSS name.
export interface LookOrigin {
  base: TokenValues
}

// A token the template has changed since: its value then and now, and the library's own where it set one.
export interface TokenUpdate {
  token: string
  was?: string
  now?: string
  library?: string
}

export interface FetchSpec {
  url?: string
  bind?: { url: string }
  every?: number
  reader?: string
}

export interface Fetched {
  data: Readonly<Ref<unknown>>
  loading: Readonly<Ref<boolean>>
  failed: Readonly<Ref<boolean>>
}

export type Size = 'narrow' | 'medium' | 'wide'

export interface SizeRange {
  size: Size
  min: number
  max: number | null
}

export interface VariantRule {
  if?: Test
  size?: Size[]
  minWidth?: number
  maxWidth?: number
  scheme?: Scheme
}

type StyleOverride = Record<string, string | number | null>

export interface NodeOverride {
  hidden?: boolean
  order?: string[]
  props?: Record<string, unknown>
  bind?: Record<string, string | null>
  style?: StyleOverride
  bindStyle?: Record<string, string | null>
  hover?: StyleOverride
  pressed?: StyleOverride
  focus?: StyleOverride
  styleWhen?: StyleRule[] | null
}

export interface Variant {
  id: string
  group?: string
  when?: VariantRule
  overrides?: Record<string, NodeOverride>
  vars?: TokenValues
}

export interface StepChange {
  upgrade: (value: any) => any
  describe: string
}

export interface Step {
  from: number
  to: number
  changes: StepChange[]
}

export interface Upgraded<Value> {
  value: Value
  changes: string[]
  problem?: string
}

export interface ReadOptions {
  to?: number
}

export interface ReadDefinition {
  definition: Definition
  changes: string[]
  problem?: string
}

export interface Formats {
  definition: { read: number; write: number }
  layout: { read: number; write: number }
  features: readonly string[]
}

export type FeatureKind = 'definition' | 'layout'

export type Feature =
  | { id: string; kind: 'definition'; describe: string; usedBy: (definition: Definition) => boolean }
  | { id: string; kind: 'layout'; describe: string; usedBy: (layout: LayoutDefinition) => boolean }

export interface Problem {
  message: string
  severity?: 'warning'
  nodeId?: string
  variant?: string
  fetch?: string
}

export type ValueReader = (path: string) => unknown

export interface MappedDefinition {
  definition: Definition
  changes: string[]
}

export type Featured<Kind extends FeatureKind> = Kind extends 'layout' ? LayoutDefinition : Definition

export interface FetchAnswerOptions {
  reader?: string
  context?: unknown
  data?: unknown
}

export interface ParsedPath {
  negate: boolean
  source: string
  keys: string[]
}

export type ComponentPropType = 'string' | 'number' | 'boolean' | 'enum' | 'object' | 'list' | 'action'

export interface ComponentProp {
  type: ComponentPropType
  default?: unknown
  // What an editor draws it with on its own: never what a use gets.
  example?: unknown
  options?: readonly string[]
  required?: boolean
  description?: string
}

export interface PropSpec {
  type: ComponentPropType
  default: unknown
  options?: readonly string[]
  accepts?: readonly FieldType[]
  // An icon's name, which a checker can hold to the set the kit draws from; or the set an icon's drawn from, by its id.
  format?: 'icon' | 'icon-set'
  renamedFrom?: string
  required?: boolean
}

export interface BlockSpec {
  type: string
  label?: string
  // What it is, in a sentence an editor shows beside its label.
  description?: string
  icon?: string
  group?: string
  container?: boolean
  clickable?: boolean
  // A control of its own, a button or a link, which the keyboard reaches already: any other block tapped is made one.
  control?: boolean
  repeats?: boolean
  slots?: Record<string, SlotRule>
  props: Record<string, PropSpec>
  events?: Record<string, BlockEvent>
  handle?: boolean
  tokens?: readonly Token[]
  retired?: boolean | string
  inspector?: BlockInspector
}

// The styles Simple mode can offer a block: text colour, fill, text size, weight, corners, shadow, and the spacing box.
export type SimpleStyle = 'color' | 'background' | 'font-size' | 'font-weight' | 'border-radius' | 'box-shadow' | 'spacing'

// How an editor offers the block: in Simple mode, only these props and these styles (each left out, its own choice).
export interface BlockInspector {
  simple?: { props?: readonly string[]; style?: readonly SimpleStyle[] }
}

export interface IframeBlockOptions {
  heightEvent?: string
}

export interface HtmlBlockOptions {
  allowScripts?: boolean
  loadScript?: (src: string) => Promise<unknown> | void
}

export type EmbedTweet = (element: HTMLElement, tweet: { id: string; theme: Scheme }) => (() => void) | void

export interface TweetBlockOptions {
  embed?: EmbedTweet
}

export interface SearchQuery {
  query: string
  sort?: string
}

export interface ElementOptions {
  kit: Kit
  context?: unknown
  indexFor: (where: { library: string; channel: string }) => string
  stylesheet: string
  fontsFor?: (library: string) => string
  tag?: string
}

export interface RetiredUse {
  id: string
  name: string
  nodeId: string
  type: string
  block: string
  replacement?: string
}

export interface BlockEvent {
  description?: string
}

export interface Handle {
  get(path: string): unknown
  subscribe(path: string, listener: (value: unknown) => void): () => void
  do(action: string, value?: unknown): void
}

export interface SlotRule {
  accepts?: readonly string[]
  max?: number
}

export interface RegionOptions extends SlotRule {
  type?: string
}

export type Locals = Readonly<Record<string, unknown>>

export interface RepeatPosition {
  index: number
  number: number
  first: boolean
  last: boolean
  count: number
}

export interface Block extends BlockSpec {
  component: Component
}

export interface Placeholder {
  node: TreeNode
  block: Block
  empty?: string
  error?: unknown
}

export type FieldType = 'string' | 'number' | 'boolean' | 'list' | 'object' | 'action'

export interface FieldSpec {
  type: FieldType
  description?: string
  // The values it can be, for an editor to offer as a choice (a context's `edition`).
  options?: readonly string[]
  item?: FieldSpec
  fields?: Record<string, FieldSpec>
  open?: boolean
}

export type ValueType = FieldType | 'any'

export interface ValueInScope {
  path: string
  type: ValueType
  group: string
  description?: string
  open?: boolean
}

export interface SourceSetup<Data = unknown> {
  data: Readonly<Ref<Data>>
  index: Readonly<Ref<number>>
  context: unknown
}

interface SourceBase {
  id: string
  label?: string
  fields?: Record<string, FieldSpec>
  open?: boolean
}

export interface ContextSourceOptions {
  id?: string
  label?: string
  fields?: Record<string, FieldSpec>
}

export interface SetupSource<Data = unknown> extends SourceBase {
  setup(setup: SourceSetup<Data>): unknown
}

export interface ComposableSource extends SourceBase {
  use(props: Record<string, unknown>, context: unknown): unknown
  as?: string
}

export type SourceSpec<Data = unknown> = SetupSource<Data> | ComposableSource

export interface GuardedAction {
  action: string
  arg: unknown
  node: string
  data: unknown
  index: number
  context: unknown
}

export interface ActionEvent extends GuardedAction {
  type: 'action'
  widget: string
  blocked: boolean
}

export interface ViewEvent {
  type: 'view'
  widget: string
  data: unknown
  index: number
  context: unknown
}

export interface FailureEvent {
  type: 'error'
  error: unknown
  drawing: boolean
  widget?: string
  node?: string
}

export type TrackEvent = ActionEvent | ViewEvent | FailureEvent

export type Guard = (action: GuardedAction) => boolean | void | Promise<boolean | void>

export type Track = (event: TrackEvent) => void

/** A picture's other sizes, as a `srcset` (`"…/w=480 480w, …/w=960 960w"`), from its address and the widget's data. */
export type SrcsetFor = (src: string, data: unknown) => string | undefined

export interface KitAdditions {
  sources?: SourceSpec[]
  blocks?: Block[]
}

interface KitHooks {
  guard?: Guard
  track?: Track
  srcsetFor?: SrcsetFor
}

export interface KitOptions extends KitAdditions, KitHooks {
  id?: string
  themes?: Theme[]
  tokens?: Token[]
  readers?: Record<string, Reader>
  fetch?: KitFetch
  icons?: IconSet
  iconSets?: Record<string, KitIconSet>
}

export interface WidgetLoader {
  pick(data: unknown, options?: PickOptions): string | undefined
  load(id: string): Promise<Definition | undefined>
  loadFor(data: unknown, options?: PickOptions): Promise<Definition | undefined>
}

export interface PickOptions {
  except?: readonly string[]
}

export interface Kit extends KitHooks {
  id?: string
  sources: Record<string, SetupSource>
  blocks: Record<string, Block>
  themes: Theme[]
  tokens: Token[]
  readers: Record<string, Reader>
  fetch?: KitFetch
  icons?: IconSet
  iconSets: Record<string, KitIconSet>
  library?: WidgetLoader
}

export interface IconSet {
  base?: string
  custom?: Record<string, string>
  map?: Record<string, string>
}

export interface KitIconSet {
  label?: string
  url: (name: string) => string
  map?: Record<string, string>
  transform?: (svg: SVGSVGElement) => void
}

export type KitFetch = (url: string, init?: RequestInit) => Promise<FetchedFile>

export interface ReaderAsked {
  url: string
  context: unknown
  data: unknown
}

export interface Reader {
  label?: string
  /** Where it reads from, as `https://api.example.com`: an address elsewhere is refused before `headers` is asked. */
  origins?: readonly string[]
  headers?: (asked: ReaderAsked) => Record<string, string> | undefined
  read?: (answer: unknown, asked: ReaderAsked) => unknown
}

export type TokenValues = Record<string, string>

export interface Token {
  name: string
  default: string
  description?: string
}

export interface Theme {
  id: string
  label?: string
  dark?: string
  scheme?: Scheme
  values: TokenValues
}

export type Scheme = 'light' | 'dark'

export type SchemePreference = Scheme | 'auto'

export interface LibraryOptions {
  publishedAt?: Date | string
  vars?: TokenValues
  icons?: IconSet
  extensions?: readonly string[]
}

export interface SkippedWidget {
  id: string
  name?: string
  problems: Problem[]
}

export interface IndexEntry {
  id: string
  name?: string
  match?: Test[]
  kind?: 'component'
  file: string
  definition?: Definition
}

export interface LibraryIndex {
  format: 'blocks-index'
  version: number
  kit?: string
  publishedAt?: string
  vars?: TokenValues
  icons?: IconSet
  extensions?: string[]
  checked?: string
  layouts?: string
  widgets: IndexEntry[]
}

export interface Publication {
  index: LibraryIndex
  files: Record<string, string>
}

export type ExtensionFiles = Record<string, Uint8Array>

export interface ExtensionManifest {
  entry: string
  styles: string[]
}

export interface ExtensionBundle {
  files: ExtensionFiles
  manifest: ExtensionManifest
  size: number
}

export type BundleFound = { bundle: ExtensionBundle; problem?: undefined } | { bundle?: undefined; problem: string }

export interface ExtensionsOptions {
  load?: (folder: string) => Promise<unknown>
  base?: string | URL
}

export interface ExtensionFailure {
  url: string
  problem: string
}

export interface ExtendedKit {
  kit: Kit
  added: { url: string; blocks: string[] }[]
  failed: ExtensionFailure[]
}

export interface FetchedFile {
  ok: boolean
  status: number
  json(): Promise<unknown>
}

export type FetchFile = (url: URL, init?: RequestInit) => Promise<FetchedFile>

export type IndexCache = Pick<Storage, 'getItem' | 'setItem'>

export interface LibraryLoaderOptions {
  fetch?: FetchFile
  loadExtension?: (folder: string) => Promise<unknown>
  cache?: IndexCache
}

export interface LibraryLoader {
  index: Readonly<ShallowRef<LibraryIndex | undefined>>
  error: Readonly<ShallowRef<Error | undefined>>
  skipped: ComputedRef<readonly SkippedWidget[]>
  failed: Readonly<ShallowRef<readonly ExtensionFailure[]>>
  definitions: ComputedRef<Definition[]>
  layouts: Readonly<ShallowRef<readonly LayoutDefinition[]>>
  vars: ComputedRef<TokenValues>
  kit: ComputedRef<Kit>
  ready: Promise<LibraryIndex>
  pick(data: unknown, options?: PickOptions): string | undefined
  load(id: string): Promise<Definition | undefined>
  loadFor(data: unknown, options?: PickOptions): Promise<Definition | undefined>
  loadLayouts(): Promise<readonly LayoutDefinition[]>
  refresh(): Promise<boolean>
}

export interface KitManifest {
  version: 1
  id?: string
  blocks: Record<string, BlockSpec>
  sources: Record<string, { fields: Record<string, FieldSpec> }>
  tokens: Token[]
  readers: Record<string, { label: string }>
  formats: { definition: number; features?: string[] }
}

export interface BuiltApp {
  name: string
  manifest: KitManifest
}

export interface BuildProblem extends Problem {
  build: string
  part: string
}

export type Breakpoint = 'sm' | 'md' | 'lg'

export type ByBreakpoint = Partial<Record<Breakpoint, number>>

export interface Screen {
  id: 'phone' | 'tablet' | 'desktop'
  breakpoint: Breakpoint
  label: string
  min: number
  preview: number
}

export interface FillWidget {
  widget: string
  variant?: string
  only?: boolean
}

export interface SlotFill {
  take?: number
  where?: Test[]
  widgets?: FillWidget[]
}

export interface LayoutSlot {
  id: string
  span?: ByBreakpoint
  rows?: ByBreakpoint
  fill?: SlotFill
  pin?: string
  widget?: string
  variant?: string
  hidden?: boolean
}

export interface LayoutSection {
  id?: string
  repeat?: boolean | number
  stack?: boolean
  style?: StyleValues
  slots: LayoutSlot[]
}

export interface LayoutDefinition {
  version: number
  id: string
  kind?: 'layout'
  name?: string
  columns?: number
  match?: Test[]
  sections: LayoutSection[]
  widths?: Record<string, 'full'>
  variants?: LayoutVariant[]
  requires?: string[]
  // Kept in the studio's layouts only: a publication leaves it out.
  template?: TemplateOrigin<LayoutDefinition>
}

export type SlotOverride = Partial<Omit<LayoutSlot, 'id'>>

export interface SectionOverride {
  style?: StyleValues
}

export interface LayoutVariant {
  id: string
  label?: string
  when?: { if?: Test }
  overrides?: Record<string, SlotOverride | SectionOverride>
  order?: string[]
}

export interface ResolvedLayout {
  layout: LayoutDefinition
  variant: string
}

export interface LayoutProblem {
  message: string
  severity?: 'warning'
  variant?: string
  slot?: string
  section?: number
}

export interface LayoutCheckOptions {
  definitions?: readonly Pick<Definition, 'id'>[]
}

export interface Placement<Item = unknown> {
  slot: LayoutSlot
  items: Item[]
  section: number
  pass?: number
  part?: number
  full?: boolean
}

export interface Band<Item = unknown> {
  section: number
  pass?: number
  style?: StyleValues
  cells: Placement<Item>[]
}

export type ItemReader = (item: unknown) => (path: string) => unknown

export type PlacingWidget = Pick<Definition, 'id' | 'match'> & Partial<Pick<Definition, 'kind' | 'variants'>>

export interface PlaceOptions {
  showEmpty?: boolean
  definitions?: readonly PlacingWidget[]
  readItem?: ItemReader
}

export interface AdmitOptions {
  library?: readonly Definition[]
  check?: boolean
}

export interface Admitted {
  definition: Definition
  changes: string[]
  problems: Problem[]
}

export interface AdmittedLayout {
  layout: LayoutDefinition
  changes: string[]
  problems: LayoutProblem[]
}

export interface UpdateOptions {
  dropUnknown?: boolean
}

export interface KitChange {
  widget: string
  change: string
}

export interface UpdatedDrafts {
  drafts: readonly Definition[]
  changes: KitChange[]
}
