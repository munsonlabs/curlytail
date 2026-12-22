import type { BlockSpec } from '@curlytail/core'
import type { ExtensionManifest } from '@curlytail/core/extensions'
import type { AskedIn } from '@curlytail/sdk/server'

// A kept copy of a build's files, as the library's list has it.
export interface KeptExtension extends ExtensionManifest {
  name: string
  id: string
  files: number
  size: number
  from?: string
  addedAt?: string
  addedBy?: string
  blocks?: Record<string, BlockSpec>
  dev?: undefined
}

export interface DevLink {
  name: string
  id: string
  dev: string
  from?: undefined
  addedAt?: string
  addedBy?: string
}

// One of a library's extensions, as its list has it: a kept copy of a build's files, or a dev link to a module.
export type LibraryExtension = KeptExtension | DevLink

// One as the studio shows it: where it's loaded from, and the blocks it added or why it couldn't.
export type ShownExtension = LibraryExtension & { url: string; added?: string[]; failed?: string }

// What a kept copy says of itself, beside its files: its manifest, what it's called, and how much is in it.
export interface KeptManifest extends ExtensionManifest {
  name: string
  files: number
  size: number
}

// A build's files, unzipped where it was added, sent to be kept.
export interface SentBundle {
  name: string
  files: Record<string, Uint8Array>
  manifest: unknown
  from?: string
  by?: string
}

export interface Bytes {
  read(key: string): Promise<string | undefined>
  readBytes(key: string): Promise<Uint8Array | undefined>
  write(key: string, text: string): Promise<void>
  writeBytes(key: string, bytes: Uint8Array, type?: string): Promise<void>
  list(folder: string): Promise<string[]>
  remove(key: string): Promise<void>
}

export interface KeptJson {
  storage: Bytes
  readJson<Value>(key: string, fallback: Value): Promise<Value>
  writeJson(key: string, value: unknown): Promise<void>
}

type Change = <Args extends unknown[], Answer>(work: (...args: Args) => Promise<Answer>) => (...args: Args) => Promise<Answer>

// The little of the server's module store this module reads, so it needn't import a host.
export interface ExtensionsStore {
  has(id: string): Promise<boolean>
  oneAtATime: Change
  library(id: string): KeptJson
  published(id: string): KeptJson
}

export interface ExtensionsRouteContext {
  params: Record<string, string>
  rest: string
  store: ExtensionsStore
  person?: string
}

export type ExtensionsRouteAnswer = (request: Request, context: ExtensionsRouteContext) => Promise<Response>

export interface ExtensionsRouter {
  get(path: string, answer: ExtensionsRouteAnswer): void
  post(path: string, answer: ExtensionsRouteAnswer): void
  put(path: string, answer: ExtensionsRouteAnswer): void
  delete(path: string, answer: ExtensionsRouteAnswer): void
}

export type OwnStore = (context: AskedIn) => ExtensionsStore

// `extensions`, the service: another module's route reaching a library's extensions.
export interface ExtensionsService {
  devLink(context: AskedIn, library: string): Promise<DevLink | undefined>
  keptPaths(context: AskedIn, library: string): Promise<string[]>
  restoreList(context: AskedIn, library: string, kept: readonly string[]): Promise<string[]>
  blocksOf(context: AskedIn, library: string): Promise<Record<string, BlockSpec>>
}

export interface ExtensionsServerOptions {
  fetch?: (url: string, options: { onThisMachine: boolean }) => Promise<Response>
  // The studio's server runs on this machine, as a dev server does, so it may fetch from this machine and its network.
  onThisMachine?: boolean
}
