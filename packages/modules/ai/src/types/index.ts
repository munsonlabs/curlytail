import type { BlockSpec, Definition, Kit, LayoutDefinition, TokenValues } from '@curlytail/core'
import type { FeedAddress, Image, KeptSamples, Revisions, Role } from '@curlytail/sdk/api'
import type { Attempt } from '../requests/asking'

// The app's examples for the AI's rules, by name (`{ bindPath: 'story.title' }`): its `ai.guide`.
export type AiGuide = Record<string, string>

// A picture as a model takes one: base64, and what kind it is.
export interface Picture {
  mediaType: string
  data: string
}

// The turn before a follow-up ("make it bigger"), for the model to read it by: what was asked, and what the answer did.
export interface TurnBefore {
  prompt: string
  answer: string
}

// What a check says of an answer: it passed, with what it made of it, or why it won't do, or what would make it better.
export type Checked<Passed> = { passed: Passed } | { problems: string[]; advice?: true }

// A library scored for some data, to compare one build with another.
export interface LibraryScore {
  widgets: number
  components: number
  componentUses: number
  variants: number
  samplesDrawn: number
  samples: number
  kindsDrawn: number
  kinds: number
  repeatedPieces: number
}

// A sample's key: what a list naming others names it by, and what tells two apart.
export type SampleKey = (sample: unknown) => unknown

// What new widgets are asked for with.
export interface NewWidgetsAsked {
  prompt: string
  kit: Kit
  samples: readonly unknown[]
  sampleKey: SampleKey
  widgets: readonly Definition[]
  // Where the samples load from: a library's feeds.
  samplesUrls?: readonly string[]
  // A sample's feed, when they're from several.
  feedOf?: (sample: unknown) => string | undefined
  // The app's layout samples: one for each way it can ask a story drawn.
  layouts?: readonly unknown[]
  // The widget open in the editor, for its style.
  reference?: Definition
  theme?: TokenValues
  cover?: 'kit'
  attempt?: Attempt<WidgetsAnswer>
  guide?: unknown
}

// What a model answers new widgets with.
export interface WidgetsAnswer {
  widgets?: unknown
  samples?: unknown
  theme?: TokenValues
  note?: string
}

// What an answer of new widgets is held to.
export interface NewWidgetsChecked {
  kit: Kit
  widgets: readonly Definition[]
  samples: readonly unknown[]
  sampleKey: SampleKey
  prompt?: string
  samplesUrls?: readonly string[]
  advise?: boolean
  // The names the kit's icon set draws (`iconNamesFor`), to advise of an icon it hasn't got.
  iconNames?: Set<string>
}

// New widgets that passed: the widgets to add, the samples they bring, and the look to set.
export interface NewWidgetsPassed {
  next: Definition[]
  added: unknown[]
  theme?: TokenValues
}

// What a layout is asked for with.
export interface NewLayoutAsked {
  prompt: string
  kit: Kit
  samples?: readonly unknown[]
  sampleKey: SampleKey
  widgets?: readonly Definition[]
  layouts?: readonly LayoutDefinition[]
  // One to change, whole, rather than a new one.
  layout?: LayoutDefinition
  attempt?: Attempt<LayoutAnswer>
}

// What a layout answer is held to.
export interface NewLayoutChecked {
  kit: Kit
  widgets?: readonly Definition[]
  layouts?: readonly LayoutDefinition[]
  samples?: readonly unknown[]
  advise?: boolean
}

export interface LayoutAnswer {
  layout?: unknown
  note?: string
}

// The slots a change added, changed and removed, by id.
export interface SlotChanges {
  added: string[]
  changed: string[]
  removed: string[]
}

// A block the AI wrote: its name, its file, and a sentence on it.
export interface BlockAnswer {
  name?: string
  code?: string
  note?: string
}

// What trying a block's file found: the blocks it exports, and what it did wrong as it ran.
export interface BlockTried {
  blocks?: unknown
  problems?: string[]
}

// What the AI's server is told a block is held to: it knows nothing of Curlytail's.
export interface BlockRequest {
  prompt: string
  taken: string[]
  tokens: readonly string[]
  group: string
  // The block to change, sent on every try.
  block?: { code: string }
  attempt?: { answer: { code?: string }; problems: string[] }
}

// What a block is asked for with: what to make, or how to change `block`; the kit's block types already; the last try.
export interface BlockAsked {
  prompt: string
  block?: { code: string }
  taken: string[]
  attempt?: BlockRequest['attempt']
}

// What a block's answer is checked with: trying its file, the kit's block types already, and saying it's tried.
export interface BlockChecking {
  tryIt: (code: string) => Promise<BlockTried>
  taken: readonly string[]
  onTrying?: () => void
}

// A block that worked: its name as its file is called, its code, a note, and its spec as trying it found it.
export interface MadeBlock {
  name: string
  code: string
  note?: string
  block: Record<string, unknown>
}

// The little of the server's module store the server part keeps its use in: its own files, changed one at a time.
export interface AiStore {
  studio: {
    readJson<Value>(key: string, fallback: Value): Promise<Value>
    writeJson(key: string, value: unknown): Promise<void>
  }
  oneAtATime<Args extends unknown[], Result>(change: (...args: Args) => Promise<Result>): (...args: Args) => Promise<Result>
}

// What the server part's tools for an agent read: a library's drafts, look, layouts, images and samples, kept as the
// studio keeps them; the library `/mcp/<library>` names, the person's role in it, and the API's own origin.
export interface AiToolContext extends AiRouteContext {
  params: Record<string, string>
  role?: Role
  origin: string
  store: AiStore & {
    drafts(id: string): Promise<unknown[]>
    theme(id: string): Promise<Record<string, unknown>>
    layouts(id: string): Promise<unknown[] | null | undefined>
    revisions(id: string): Promise<Revisions>
    saveDrafts(id: string, widgets: unknown[], revision?: number): Promise<unknown>
    saveTheme(id: string, vars: Record<string, unknown>, revision?: number): Promise<unknown>
    saveLayouts(id: string, layouts: unknown[], revision?: number): Promise<unknown>
    addImage(id: string, image: ImageUpload): Promise<Image[]>
    samples(id: string): Promise<KeptSamples>
  }
}

// A public address's bytes, no more than `most`: Node's reader on a machine, a Worker's on the API.
export type PublicBytes = (href: string, signal: AbortSignal | undefined, most: number) => Promise<{ bytes: Uint8Array }>

// A webview's own kit: its library's (`<library>.<webview>`) widgets are drawn and checked with it, not the app's.
export interface WebviewKit {
  id: string
  kit: Kit
  samples?: readonly unknown[]
}

// A widget as a library draws it: its library's kit, its own definition, the library's components and look, an item to
// draw, and how wide.
export interface WidgetDrawing {
  kit: Kit
  widget: Definition
  components: readonly Definition[]
  vars: TokenValues
  sample: unknown
  width: number
}

// A picture of a widget drawn, where there's a browser to draw it in; nothing where there isn't.
export type DrawWidget = (drawing: WidgetDrawing) => Promise<Picture | undefined>

// An image as an upload sends it: its name, ending in its kind (`logo.png`), and its bytes in base64.
export interface ImageUpload {
  name: string
  data: string
}

// The little of a route's context the server part reads: the API's settings, with its key; who asked, and what they
// may do; and its own store.
export interface AiRouteContext {
  env?: Record<string, any>
  person?: string
  access?: { admin: boolean; client?: string }
  store: AiStore
  // A Worker's `ctx.waitUntil`, which keeps what's handed to it running once the request's client has gone.
  waitUntil?: (work: Promise<unknown>) => void
}

export type AiRouteAnswer = (request: Request, context: AiRouteContext) => Promise<Response>

// The little of a studio's server its server part uses: a route at a path under `/api/ai/`.
export interface AiRouter {
  get(path: string, answer: AiRouteAnswer): void
  post(path: string, answer: AiRouteAnswer): void
}

// How a call to the AI goes: stopped with `signal`, told what it's doing as it goes with `onProgress`.
export interface CallOptions {
  signal?: AbortSignal
  onProgress?: (fields: { step?: string }) => void
}

// One of the AI's calls (`CALLS`): a request in, its answer out, or a throw saying why not.
export type AiCall = (request: unknown, options?: CallOptions) => Promise<any>

// Where a person stands today with the API's own AI: tokens used, the limit when there's one, and when the day turns;
// `problem` when the limit is set wrong, so the AI answers nothing.
export interface HostedToday {
  used: number
  limit?: number
  problem?: string
  resetsAt: string
}

// A Curlytail AI on someone's own machine, as Settings connects it: its address and the token it printed.
export interface AiAddress {
  url: string
  token: string
}

export type ConnectionStatus = 'off' | 'saved' | 'checking' | 'on' | 'error'

export interface AiStudioOptions {
  // The Curlytail AI running beside a studio on this machine, connected to unless this browser has another of its own.
  localAi?: AiAddress
}

// An app as a build loads it where it's installed: its kit, its samples and how it reads a feed, and its version.
export interface BuildApp {
  kit: Kit
  version: string
  samples?: readonly unknown[]
  sampleKey?: SampleKey
  samplesFrom?: (json: unknown, url: string) => Record<string, unknown>[] | undefined
  layoutSamples?: readonly unknown[]
  ai?: { guide?: AiGuide }
}

export type OrProblem<T> = ({ problem?: undefined } & T) | { problem: string }

// What a build reads of a studio and saves to it, as whoever asked: the host makes it of its modules' clients.
export interface BuildStudio {
  libraries(): Promise<readonly { id: string }[]>
  createLibrary(id: string, name?: string): Promise<unknown>
  drafts(library: string): Promise<readonly unknown[]>
  saveDrafts(library: string, widgets: unknown[]): Promise<unknown>
  layouts(library: string): Promise<readonly unknown[] | null>
  saveLayouts(library: string, layouts: unknown[]): Promise<unknown>
  theme(library: string): Promise<TokenValues>
  saveTheme(library: string, vars: TokenValues): Promise<unknown>
  samples(library: string): Promise<KeptSamples>
  saveSamples(library: string, samples: KeptSamples): Promise<unknown>
  // Where the library's app is installed, the one it's edited with.
  appAddress(library: string): Promise<string | undefined>
  setAppAddress(library: string, address: string): Promise<unknown>
  // The blocks its extensions add, as specs: here they can't be drawn, only checked against.
  extensionBlocks(library: string): Promise<Record<string, BlockSpec>>
  // As the studio publishes: its drafts, layouts, look and icons, and its webviews', the release put on Preview; or why
  // nothing went.
  publish(library: string, note: string): Promise<OrProblem<{ number: number }>>
  makeLive(library: string, release: number): Promise<unknown>
}

export interface BuildRequest {
  prompt: string
  library: string | { id: string; name?: string }
  // Where the library's app is installed, else the one it names.
  app?: string
  feed?: string
  feeds?: readonly (string | FeedAddress)[]
  samples?: readonly unknown[]
  publish?: boolean
  live?: boolean
  layout?: boolean
  cover?: 'kit'
  // The caller's Authorization, to save with: never kept.
  login?: string
}

export type BuildPhase = 'site' | 'widgets' | 'layout' | 'publish' | 'live'

export interface BuildStep {
  at: string
  text: string
  phase?: BuildPhase
  widgets?: string[]
  layout?: string
}

export interface Built {
  build: string
  widgets: string[]
  look: number
  note?: string
  layout?: string
  release?: number
}

export interface BuildJob extends Partial<Built> {
  job: string
  status: 'running' | 'done' | 'failed'
  library: string
  startedAt: string
  endedAt?: string
  steps: BuildStep[]
  error?: string
}

// A tool an agent calls (through MCP, say), and what it answers: the sdk's, which serves it.
export type { McpAnswer as AgentAnswer, McpTool as AgentTool } from '@curlytail/sdk/mcp'
