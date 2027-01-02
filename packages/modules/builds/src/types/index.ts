import type { Definition, Kit, KitManifest } from '@curlytail/core'
import type { Webview } from '@curlytail/sdk/api'
import type { AppContract, HostApp } from '@curlytail/editor/host'
import type { AskedIn } from '@curlytail/sdk/server'

export interface AppJson {
  format: number
  id: string
  name: string
  version: string
  files: string[]
  label?: string
  base?: string
  studio?: string
  webviews: Record<string, string>
  webviewPreviews?: Record<string, string>
  preview?: string
}

export type OrProblem<T> = ({ problem?: undefined } & T) | { problem: string }

export interface StudioEntry {
  id: string
  name?: string
  kit: Kit
  samples?: unknown[]
  widgets?: Definition[]
  layouts?: unknown[]
  context?: object
  sampleKey?: (sample: unknown) => unknown
  sampleType?: (sample: unknown) => unknown
  inspector?: { fieldHints?: Record<string, Record<string, string[]>> }
  webviews?: StudioEntryWebviewSpec[]
  samplesFrom?: (json: unknown, url: string) => Record<string, unknown>[] | undefined
  previewFiles?: (from: { library: string; samples: unknown[] }) => Record<string, unknown>
  branding?: { name?: string; logo?: string; paw?: string }
  ai?: AppAi
}

// Its words for the AI: the examples its rules are written with, by name, and its ideas, widgets to make and changes to
// offer as one's edited.
export interface AppAi {
  guide?: Record<string, string>
  suggestions?: AppSuggestion[]
  changes?: AppSuggestion[]
}

// One of the app's own ideas, offered under an ask box: `prompt` is what it asks, in words.
export interface AppSuggestion {
  id: string
  title: string
  prompt: string
  description?: string
  icon?: string
  color?: string
}

// A whole page the app opens (a story page, a player): the webview its page knows (`defineWebview`, what it adds to the
// app's kit and its parts by name), and beside it what the studio shows and starts it with.
export interface StudioEntryWebviewSpec extends Webview {
  name?: string
  description?: string
  icon?: string
  samples?: unknown[]
  widgets?: Definition[]
  layouts?: unknown[]
  context?: object
  // Laid over the app's: its guide's examples win, and its ideas are its own.
  ai?: AppAi
}

// As `defineStudioEntry` gives it back: drawn with the app's kit and what it adds, as its page draws it.
export interface StudioEntryWebview extends StudioEntryWebviewSpec {
  kit: Kit
}

export interface PreviewFor {
  address: string
  library: string
  studio: string
  feed?: string
}

export interface CurlytailOptions {
  id: string
  name?: string
  entry: string
  webviews?: Record<string, string>
  webviewPreviews?: Record<string, string>
  base?: string
  webviewsBase?: string
  preview?: string
  element?: boolean | string
  devStudio?: string
  label?: string
}

export interface LibraryApp {
  name: string
  address: string
}

export interface LibraryApps {
  apps: LibraryApp[]
  edit?: string
}

export interface InstalledApp extends LibraryApp {
  version: string
  base: string
  appJson: AppJson
}

export interface ReadLibraryApp extends LibraryApp {
  installed: Omit<InstalledApp, keyof LibraryApp> | null
  problem?: string
}

export interface ReadLibraryApps {
  apps: ReadLibraryApp[]
  edit?: string
}

export interface EveryLibraryApps {
  apps: Record<string, LibraryApps>
  suggested?: string
}

export type Fetch = (url: string, init?: RequestInit) => Promise<Response>

export interface BuildsServerOptions {
  suggested?: string
  // A host's own fetch, which reads any address; without it, only public hosts are read, unless `onThisMachine`.
  fetch?: Fetch
  // The studio's server runs on this machine, as a dev server does, so it may read apps on this machine and its network.
  onThisMachine?: boolean
}

export interface InstallReader {
  json(url: string): Promise<unknown>
  text(url: string): Promise<string | undefined>
}

export interface KeptJson {
  readJson<Value>(key: string, fallback: Value): Promise<Value>
  writeJson(key: string, value: unknown): Promise<void>
}

// The little of the server's module store this module reads, so it needn't import a host.
export interface BuildsStore {
  has(id: string): Promise<boolean>
  library(id: string): KeptJson
}

// What the server gives `provides`: this module's own store for the request whose route context, any module's, it's given.
export type OwnStore = (context: AskedIn) => BuildsStore

export interface BuildsRouteContext {
  params: Record<string, string>
  store: BuildsStore
}

export type BuildsRouteAnswer = (request: Request, context: BuildsRouteContext) => Promise<Response>

export interface BuildsRouter {
  get(path: string, answer: BuildsRouteAnswer): void
  put(path: string, answer: BuildsRouteAnswer): void
}

export interface RunningWhat {
  address?: string
  app?: string
}

export interface Running {
  libraries: string[]
  unread: string[]
}

export interface BuildsService {
  appsOf(context: AskedIn, library: string): Promise<LibraryApps>
  running(context: AskedIn, what: RunningWhat): Promise<Running>
  libraryApp(context: AskedIn, library: string, which?: string): Promise<InstalledApp | undefined>
  kitAt(app: InstalledApp, webview?: string): Promise<KitManifest | undefined>
}

export interface LoadedEntry extends HostApp {
  kit: Kit
}

export interface LoadedApp extends HostApp {
  id: string
  name: string
  address: string
  version: string
  label?: string
  // Each webview's page, where the install has it, a whole address with the query the studio opens it with.
  webviewPages?: Record<string, string>
}

export interface InstalledPages {
  preview?: string
  webviewPages: Record<string, string>
}

// An app loaded in Node with no studio page open, its webviews with it for a release, and its stylesheet's whole address
// where it has one, for a widget drawn with its kit.
export interface NodeApp extends LoadedApp {
  webviews?: StudioEntryWebview[]
  stylesheet?: string
}

export interface BuildsAppService extends AppContract {
  following: boolean
  appsOf(library: string): LibraryApps
  addressOf(library: string): string | undefined
  appAt(address: string, options?: { retry?: boolean }): Promise<LoadedApp | undefined>
  appOf(library: string): LoadedApp | null | undefined
  problemOf(library: string): string | undefined
  offeredAddress(): string
  setApps(library: string, apps: LibraryApps): Promise<ReadLibraryApps>
  setAddress(library: string, address: string): Promise<ReadLibraryApps>
  libraryApps(library: string): Promise<ReadLibraryApps>
  pagesOf(library: string, app: string): InstalledPages | null | undefined
}

export interface FollowInstalls {
  loaded(): { address: string; version?: string }[]
  versionAt(address: string): Promise<string | undefined>
  canReload(): boolean
  reload(): void
  every?: number
}

export interface InstallCheck {
  studio: string
  address?: string
  folder?: string
  from?: string
  headers?: Record<string, string>
}

export interface InstallCheckFound {
  library: string
  channel: string
  release: number
  problem?: string
}

export interface InstallChecked {
  checked: InstallCheckFound[]
  problems: InstallCheckFound[]
  unread: string[]
}
