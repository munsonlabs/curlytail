import type { BlockSpec, Definition, KitManifest, LayoutDefinition, LibraryIndex, Publication } from '@curlytail/core'
import type { Role } from '@curlytail/sdk/api'

// What a release carries besides its widgets, each as a hash: the same hash, the same of it.
export interface ReleaseLook {
  theme: string
  icons: string
  layouts: string
  extensions: string
}

export interface ReleasedWidget {
  id: string
  hash: string
}

export interface Release {
  number: number
  publishedAt: string
  note?: string
  build?: string
  buildLabel?: string
  widgets: ReleasedWidget[]
  layouts?: string[]
  extensions?: string[]
  webviews?: string[]
  look: ReleaseLook
}

export type LookPart = keyof ReleaseLook

export interface ReleaseChanges {
  added: { id: string; version: number }[]
  changed: { id: string; version: number }[]
  removed: { id: string }[]
  parts: LookPart[]
}

// A release as the pages list it: each widget with its version, and what changed since the one before.
export interface DescribedRelease extends Omit<Release, 'widgets' | 'look'> {
  widgets: { id: string; version: number }[]
  changes?: ReleaseChanges
}

export interface PublishBody {
  note?: string
  publication: Publication
  layouts?: LayoutDefinition[]
  build?: string
  // Each of the library's webviews, by id, released with it.
  webviews?: Record<string, WebviewPublication>
}

export interface WebviewPublication {
  publication: Publication
  layouts?: LayoutDefinition[]
}

export interface Drawn {
  widgets: Definition[]
  layouts: LayoutDefinition[]
}

// What a release draws, and the build it was made for, to check it against another.
export interface ReleaseDrawn extends Drawn {
  build?: string
  buildLabel?: string
}

export type ChannelName = 'live' | 'preview'

// A channel's index: a release's, its paths from the library's folder, saying which release and when it went there.
export interface ChannelIndex extends LibraryIndex {
  release: number
  deployedAt: string
  build?: string
  buildLabel?: string
  // The release's webviews, each on the channel in an index of its own.
  webviews?: string[]
}

export interface OnChannel {
  release: number
  deployedAt: string
  build?: string
  buildLabel?: string
}

export type Channels = Partial<Record<ChannelName, OnChannel>>

export interface Deployment {
  channel: ChannelName
  release: number
  deployedAt: string
}

export interface WidgetVersion {
  version: number
  release: number
  publishedAt: string
  live?: boolean
}

export interface BuildToCheck {
  kit?: KitManifest
  version: string
  // The blocks the library's extensions add: a release brings them, so any build draws them.
  added?: Record<string, BlockSpec>
}

export interface KeptJson {
  storage: { read(key: string): Promise<string | undefined>; write(key: string, text: string): Promise<void>; remove(key: string): Promise<void> }
  readJson<Value>(key: string, fallback: Value): Promise<Value>
  writeJson(key: string, value: unknown): Promise<void>
  namesUnder(folder: string): Promise<string[]>
}

type Change = <Args extends unknown[], Result>(change: (...args: Args) => Promise<Result>) => (...args: Args) => Promise<Result>

export type Revisions = Record<'drafts' | 'theme' | 'layouts', number>

// The little of the server's module store this module reads, so it needn't import a host.
export interface ReleasesStore {
  has(id: string): Promise<boolean>
  oneAtATime: Change
  library(id: string): KeptJson
  published(id: string): KeptJson
  drafts(id: string): Promise<unknown[]>
  layouts(id: string): Promise<unknown[] | undefined>
  theme(id: string): Promise<Record<string, unknown>>
  icons(id: string): Promise<Record<string, unknown>>
  revisions(id: string): Promise<Revisions>
  // With `revision`, refused (409) when the drafts have been saved since that one.
  saveDrafts(id: string, widgets: unknown[], revision?: number): Promise<number>
  saveTheme(id: string, vars: Record<string, unknown>): Promise<number>
  saveLayouts(id: string, layouts: unknown[]): Promise<number>
  saveIcons(id: string, icons: Record<string, unknown>): Promise<void>
  // The next save starts a snapshot of its own in History, rather than updating the newest.
  newHistoryStep(id: string): Promise<void>
}

// What publishing and deploying read: the module's own store for the request.
export interface ReleasesContext {
  store: ReleasesStore
}

export interface ReleasesRouteContext extends ReleasesContext {
  params: Record<string, string>
}

export type ReleasesRouteAnswer = (request: Request, context: ReleasesRouteContext) => Promise<Response>

// `role`, the least a route needs: a viewer for a GET and an editor for a POST unless it says.
export interface ReleasesRouter {
  get(path: string, answer: ReleasesRouteAnswer, role?: Role): void
  post(path: string, answer: ReleasesRouteAnswer, role?: Role): void
}

export interface InstallCheckFound {
  library: string
  channel: ChannelName
  release: number
  problem?: string
}

export interface InstallChecked {
  checked: InstallCheckFound[]
  problems: InstallCheckFound[]
  unread: string[]
}

export type { LibraryIndex }
