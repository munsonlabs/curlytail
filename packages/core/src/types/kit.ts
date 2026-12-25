import type { Ref } from 'vue'
import type { Definition, Problem } from './widget'
import type { Block, BlockSpec } from './blocks'

export type Locals = Readonly<Record<string, unknown>>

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

export interface ContextSourceOptions {
  id?: string
  label?: string
  fields?: Record<string, FieldSpec>
}

interface SourceBase {
  id: string
  label?: string
  fields?: Record<string, FieldSpec>
  open?: boolean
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
  // A refresh changes a widget only once it's off screen; a preview's loader draws each change at once.
  holdsWhileSeen?: boolean
  drew?(id: string, width: number, height: number): void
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

export interface FetchAnswerOptions {
  reader?: string
  context?: unknown
  data?: unknown
}

export type KitFetch = (url: string, init?: RequestInit) => Promise<FetchedFile>

export interface FetchedFile {
  ok: boolean
  status: number
  json(): Promise<unknown>
}

export type FetchFile = (url: URL, init?: RequestInit) => Promise<FetchedFile>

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
