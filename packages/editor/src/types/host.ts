import type { Component, Ref } from 'vue'
import type { Definition, Kit, TokenValues } from '@curlytail/core'
import type { Channel, Feed, FeedAddress, Fonts, Image, ListedLibrary, RouteGroup } from '@curlytail/sdk/api'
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

export interface StudioModule {
  name: string
  pages?: ModulePage[]
  settings?: Loader
  parts?: Record<string, Loader>
  routes?: RouteGroup[]
  provides?: (host: Host) => Record<string, unknown>
  setup?: (host: Host) => void
  plugin?: (context: PluginContext) => StudioPlugin | undefined
}

export interface Services {
  service<Service = unknown>(name: string): Service | undefined
  servicesWith<Service = Record<string, unknown>>(name: string): Service[]
  add(provided?: Record<string, unknown>): void
}

export type GoTo = string | { name: string; params?: Record<string, string>; query?: Record<string, string> }

export interface Host {
  modules: readonly StudioModule[]
  client: Client
  libraries: Ref<ListedLibrary[]>
  refreshLibraries(): Promise<ListedLibrary[]>
  libraryName(id: string): string
  origin(): string
  app: Ref<HostApp | undefined>
  appOf(library?: string): HostApp | undefined
  // True until the app is read, and while a library's own app loads.
  appWaiting(library?: string): boolean
  appProblemOf(library?: string): string
  readApp(): Promise<void>
  kitFor(library: string, kit: Kit): KitFor
  workspaceFor(library: string): LibraryWorkspace | undefined
  settings: StudioSettings
  service: Services['service']
  servicesWith: Services['servicesWith']
  branding: Branding
  fonts: LibraryFonts
  images: LibraryImages
  feedFor(library?: string, channel?: Channel, feed?: string): string | undefined
  phoneFor(library?: string): Phone | undefined
  partsAt(place: string): Component[]
  partsReady(place: string): boolean
  go(to: GoTo): Promise<void>
  openLibrary(): string | undefined
  pluginsFor(context: PluginContext): EditorPlugin[]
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
  load(): Promise<void>
  // `null` while its app is read, `undefined` for none of its own (the one built in is used then).
  appOf(library: string): HostApp | null | undefined
  problemOf(library: string): string | undefined
  // Where a new library's app is offered, the app installed at an address and why there's none, and naming it a library's.
  offeredAddress?(): string
  appAt?(address: string, options?: { retry?: boolean }): Promise<HostApp | undefined>
  problemAt?(address: string): string | undefined
  setAddress?(library: string, address: string): Promise<unknown>
}

export interface KitFor {
  kit: Ref<Kit>
  extensionsRead: Promise<void>
}

export interface LibraryWorkspace {
  kit: Kit
  app?: HostApp
  client?: Client
  widgets: Definition[]
  layouts: unknown[]
  context?: Record<string, unknown>
  samples: Ref<unknown[]>
  feeds?: Ref<LoadedFeed[]>
  setSamples: (list: readonly unknown[]) => Promise<void>
  setFeeds?: (feeds: readonly FeedAddress[]) => Promise<{ loaded: LoadedFeed[]; error?: string }>
  resetSamples?: () => Promise<void>
  ownSamples?: Ref<boolean>
  sampleKey: SampleKey
  kitSamples: readonly unknown[]
  // The look of the library it's part of, drawn under its own: a webview's library's. Any other library's is empty.
  ownerLook: Ref<TokenValues>
  readOwnerLook: () => Promise<void>
  savePreview?: () => Promise<void>
  extensionsRead?: Promise<void>
  owner?: string
  title?: string
  group?: { label: string; to: unknown }
  switcher?: () => unknown[]
  keptParts?: Record<string, string>
  page?: { url?: string; label?: string; icon?: string }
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

export interface LibraryFontsOf {
  fonts(): Fonts | undefined
  families(): string[]
  stylesheets(): string[]
  madeStylesheet(): string | undefined
  read(): Promise<void>
  save(change: Fonts): Promise<void>
  // Files picked, or a site's own font files as the AI copied them.
  add(files: readonly (File | FontUpload)[]): Promise<void>
  remove(file: string): Promise<void>
}

export interface LibraryFonts {
  of(library: string): LibraryFontsOf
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
  at(channel?: Channel, feed?: string): string | undefined
  channels: Record<string, unknown>
  feeds: { id: string; label?: string; url: string }[]
  label: string
  icon: string
}
