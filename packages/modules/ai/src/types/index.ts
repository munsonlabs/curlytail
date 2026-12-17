import type { Definition, Kit, LayoutDefinition, TokenValues } from '@curlytail/core'

// The app's examples for the AI's rules, by name (`{ bindPath: 'story.title' }`): its `ai.guide`.
export type AiGuide = Record<string, string>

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
  // Where the samples load from: an address, or a library's feeds.
  samplesUrls?: string | readonly string[]
  // A sample's feed, when they're from several.
  feedOf?: (sample: unknown) => string | undefined
  // The app's layout samples: one for each way it can ask a story drawn.
  layouts?: readonly unknown[]
  // The widget open in the studio, for its style.
  reference?: Definition
  theme?: TokenValues
  image?: string
  cover?: 'kit'
  attempt?: unknown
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
  samplesUrls?: string | readonly string[]
  advise?: boolean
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
  attempt?: unknown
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
  previous?: { code?: string; issues?: string[] }
}

export interface AskingForBlock {
  generate: (request: BlockRequest, options: { signal?: AbortSignal }) => Promise<BlockAnswer>
  tryIt: (code: string) => Promise<BlockTried>
  prompt: string
  // A block to change, with `prompt` saying how.
  previous?: { code: string }
  // The kit's block types already.
  taken?: string[]
  onStep?: (step: string) => void
  signal?: AbortSignal
}

// A block that worked: its name as its file is called, its code, a note, and its spec as trying it found it.
export interface MadeBlock {
  name: string
  code: string
  note?: string
  block: Record<string, unknown>
}

// The little of a studio's server its server part uses: a POST at a path under `/api/ai/`.
export interface AiRouter {
  post(path: string, answer: (request: Request) => Promise<Response>): void
}

// How a call to the AI goes: stopped with `signal`, told what it's doing as it goes with `onProgress`.
export interface CallOptions {
  signal?: AbortSignal
  onProgress?: (fields: { step?: string }) => void
}

// One of the AI's calls (`CALLS`): a request in, its answer out, or a throw saying why not.
export type AiCall = (request: unknown, options?: CallOptions) => Promise<any>

// A Curlytail AI on someone's own machine, as Settings connects it: its address and the token it printed.
export interface AiAddress {
  url: string
  token: string
}

export type ConnectionStatus = 'off' | 'saved' | 'checking' | 'on' | 'error'
