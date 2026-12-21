import type { Component, Ref } from 'vue'
import type { Definition, Kit, TokenValues } from '@curlytail/core'
import type { Channel, Feed, FeedAddress, Fonts, Image, ListedLibrary, Role, RouteGroup, SignedInAs } from '@curlytail/sdk/api'
import type { Client, FetchSamplesOptions, FontUpload } from '@curlytail/sdk/client'
import type { StudioPlugin } from './index'

export type Loader = () => Promise<Component | { default: Component }>

export interface PageEntry {
  label: string
  icon: string
  order?: number
  count?: (host: Host, library: string) => number
  shows?: (host: Host, library: string) => boolean
}

export interface ModulePage {
  path: string
  name: string
  component: Loader
  tab?: PageEntry
  menu?: PageEntry
  fills?: 'widget' | 'layout'
}

export interface PluginContext extends Host {
  library: string
  workspace?: LibraryWorkspace
}

// An address the studio's Settings lists, kept under `name` in its settings.
export interface AddressRow {
  name: string
  label: string
  description: string
  icon: string
  built?: string
}

export interface StudioModule {
  name: string
  pages?: ModulePage[]
  settings?: Loader
  parts?: Record<string, Loader>
  routes?: RouteGroup[]
  provides?: (host: Host) => Record<string, unknown>
  setup?: (host: Host) => void
  plugin?: (context: PluginContext) => StudioPlugin | undefined
  // What the host asks of the modules, each answered by the first that gives one.
  kitFor?: (host: Host, library: string, kit: Kit) => KitFor
  workspaceFor?: (host: Host, library: string) => Partial<LibraryWorkspace> | undefined
  channelsOf?: (host: Host, library: string) => Partial<Record<Channel, boolean>>
  addressRows?: (host: Host) => AddressRow[]
}

export interface Services {
  service<Service = unknown>(name: string): Service | undefined
  add(provided?: Record<string, unknown>): void
}

export type GoTo = string | { name: string; params?: Record<string, string>; query?: Record<string, string> }

// What the person signed in may do: across the studio, or in a library.
export interface HostAccess {
  me: Ref<SignedInAs>
  can(role: Role, library?: string): boolean
  // Why they can't, in a sentence for a control that's off; nothing when they can.
  whyNot(role: Role, library?: string): string | undefined
  // The same for the route a control calls, by the least role it needs: `PUT /api/libraries/:library/layouts`.
  canCall(route: string, library?: string): boolean
  whyNotCall(route: string, library?: string): string | undefined
}

export interface Host {
  modules: readonly StudioModule[]
  client: Client
  access: HostAccess
  libraries: Ref<ListedLibrary[]>
  refreshLibraries(): Promise<ListedLibrary[]>
  libraryName(id: string): string
  origin(): string
  app: Ref<HostApp | undefined>
  appOf(library?: string): HostApp | undefined
  appWaiting(library?: string): boolean
  appProblemOf(library?: string): string
  readApp(): Promise<void>
  kitFor(library: string, kit: Kit): KitFor
  workspaceFor(library: string): LibraryWorkspace | undefined
  settings: StudioSettings
  service: Services['service']
  branding: Branding
  fonts: LibraryFonts
  images: LibraryImages
  feedFor(library?: string, channel?: Channel, feed?: string, app?: string): string | undefined
  phoneFor(library?: string): Phone | undefined
  partsAt(place: string): Component[]
  // Fetches the code of the modules' parts at a place, once however often it's asked; `partsReady` says when it's in.
  fetchParts(place: string): Promise<void>
  partsReady(place: string): boolean
  go(to: GoTo): Promise<void>
  openLibrary(): string | undefined
  pluginsFor(context: PluginContext): StudioPlugin[]
}

export type SampleKey = (sample: unknown) => unknown

export interface LoadedFeed extends Feed {
  list?: unknown[]
  error?: string
}

export interface HostApp {
  id?: string
  name?: string
  // The build loaded, where it was read from an install: what a release says it was made for.
  version?: string
  label?: string
  kit: Kit
  samples?: unknown[]
  widgets?: Definition[]
  layouts?: unknown[]
  context?: Record<string, unknown>
  sampleKey?: SampleKey
  samplesFrom?: FetchSamplesOptions['from']
  preview?: string
  previewFiles?: (from: { library: string; samples: unknown[] }) => Record<string, unknown>
  branding?: { name?: string; logo?: string; paw?: string }
}

export interface AppService {
  load?(): Promise<void>
  appOf?(library: string): HostApp | null | undefined
  problemOf?(library: string): string | undefined
  // Where a new library's app is offered, the app installed at an address and why there's none, and naming it a library's.
  offeredAddress?(): string
  appAt?(address: string, options?: { retry?: boolean }): Promise<HostApp | undefined>
  problemAt?(address: string): string | undefined
  setAddress?(library: string, address: string): Promise<unknown>
  // A library's apps by name, the one it's edited with among them, and the pages each one's install opens.
  appsOf?(library: string): { apps: { name: string }[]; edit?: string }
  pagesOf?(library: string, app: string): { preview?: string; webviewPages: Record<string, string> } | null | undefined
}

export interface KitFor {
  kit: Ref<Kit>
  extensionsRead: Promise<void>
}

export interface LibraryWorkspace {
  kit: Kit
  library: string
  app?: HostApp
  client?: Client
  widgets: Definition[]
  layouts: unknown[]
  // The template's look, where the library's app has a template: what a library that sets nothing looks like.
  theme?: TokenValues
  context?: Record<string, unknown>
  samples: Ref<unknown[]>
  feeds?: Ref<LoadedFeed[]>
  readSamples?: () => Promise<void>
  setSamples: (list: readonly unknown[]) => Promise<void>
  setFeeds?: (feeds: readonly FeedAddress[]) => Promise<{ loaded: LoadedFeed[]; error?: string }>
  pasteSamples?: (list?: readonly unknown[]) => Promise<void>
  ownSamples?: Ref<boolean>
  sampleKey: SampleKey
  kitSamples: readonly unknown[]
  layoutSamples: readonly unknown[]
  look: Ref<TokenValues>
  readLook: () => Promise<void>
  savePreview?: () => Promise<void>
  extensionsRead?: Promise<void>
  owner?: string
  title?: string
  group?: { label: string; to: unknown }
  switcher?: () => unknown[]
  keptParts?: Record<string, string>
  page?: { url?: string; label?: string; icon?: string; urlIn?(app: string): string | undefined }
}

export interface StudioSettings {
  values: Record<string, unknown>
  read: Ref<boolean>
  // Why they couldn't be read, when they couldn't: nothing's saved then, as it would write the rest over.
  readProblem: Ref<string | undefined>
  part<Part = unknown>(name: string): Part | undefined
  savePart(name: string, value: unknown): Promise<Record<string, unknown>>
  addressOf(name: string): string | undefined
  feedAddress(): string | undefined
  builtFeed?: string
}

export interface BrandingParts {
  name?: string
  heading?: string
  line?: string
  logo?: string
  paw?: string
  accent?: string
}

export interface Branding {
  name: Ref<string>
  mark: Ref<Component | null | undefined>
  paw: Ref<Component | null | undefined>
  accent: Ref<string | undefined>
  welcome: Ref<{ heading: string; line: string }>
  appBranding: Ref<BrandingParts>
}

export interface LibraryFonts {
  fontsOf(library: string): Fonts | undefined
  familiesOf(library: string): string[]
  stylesheetsOf(library: string): string[]
  madeStylesheet(library: string): string | undefined
  readFonts(library: string): Promise<void>
  saveFonts(library: string, change: Fonts): Promise<void>
  // Files picked, or a site's own font files as the AI copied them.
  addFonts(library: string, files: readonly (File | FontUpload)[]): Promise<void>
  removeFont(library: string, file: string): Promise<void>
}

export interface LibraryImagesOf {
  images(): Image[]
  read(): Promise<void>
  add(files: File[]): Promise<void>
  remove(file: string): Promise<void>
}

export interface LibraryImages {
  of(library: string): LibraryImagesOf
}

export interface Phone {
  at(channel?: Channel, feed?: string, app?: string): string | undefined
  channels: Record<string, unknown>
  feeds: { id: string; label?: string; url: string }[]
  // The library's apps to pick between, when it has more than one.
  apps: { name: string; edited: boolean }[]
  label: string
  icon: string
}
