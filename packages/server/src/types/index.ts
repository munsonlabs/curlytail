import type { Face } from '@curlytail/sdk/api'
import type { Store } from '../store/index'

// A key is a path of names (`libraries/news/drafts.json`); a folder is a key with others under it.
export interface Storage {
  read(key: string): Promise<string | undefined>
  readBytes(key: string): Promise<Uint8Array | undefined>
  write(key: string, text: string): Promise<void>
  writeBytes(key: string, bytes: Uint8Array, type?: string): Promise<void>
  list(folder: string): Promise<string[]>
  remove(key: string): Promise<void>
}

export type Settings = Record<string, any>

export interface Auth {
  (request: Request, env: Settings): boolean | Promise<boolean>
  // What a refused request is asked to send (`WWW-Authenticate`), answered 401; without it, a 403.
  asksFor?: string
}

/** What a host gives the handler for each request. */
export interface Host {
  storage: Storage
  env?: Settings
}

export interface HostWithPage extends Host {
  page: (request: Request) => Response | Promise<Response>
}

export interface Route {
  method: string
  path: string
}

// `rest` is what a path ending in `*` matched, `params` each `:name` in it, decoded.
export interface RouteContext extends Host {
  rest: string
  params: Record<string, string>
  store: Store
}

export type RouteAnswer = (request: Request, context: RouteContext) => Promise<Response>

export interface Handler {
  (request: Request, host: HostWithPage): Promise<Response>
  fetch(request: Request, host: Host): Promise<Response | undefined>
  routes(): Route[]
}

export interface Library {
  id: string
  name: string
  createdAt: string
}

export interface ListedLibrary extends Library {
  widgets: number
}

export interface TrashedLibrary extends Library {
  deletedAt: string
  keptUntil: string
}

export type Kind = 'drafts' | 'theme' | 'layouts'

export type Revisions = Record<Kind, number>

export interface Snapshot {
  drafts: unknown[]
  theme: Record<string, unknown>
  layouts: unknown[] | null
}

export interface HistoryEntry {
  id: string
  at: string
  updatedAt?: string
  restoredFrom?: string
}

export interface KeptImage {
  file: string
  name: string
  size: number
}

export interface Image extends KeptImage {
  url: string
}

// `url`, a stylesheet the app has of its own; `css`, where the one made from `faces` is published.
export interface Fonts {
  url?: string
  faces?: Face[]
  css?: string
}
