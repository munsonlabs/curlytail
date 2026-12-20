import type { Role } from '@curlytail/sdk/api'
import type { AskedIn, ModuleServices } from '@curlytail/sdk/server'
import type { Who } from '../access/who'
import type { Store } from '../store/index'
import type { ModuleStore } from '../store/moduleStore'

// A key is a path of names (`libraries/news/drafts.json`); a folder is a key with others under it.
export interface Storage {
  read(key: string): Promise<string | undefined>
  readBytes(key: string): Promise<Uint8Array | undefined>
  write(key: string, text: string): Promise<void>
  writeBytes(key: string, bytes: Uint8Array, type?: string): Promise<void>
  list(folder: string): Promise<string[]>
  remove(key: string): Promise<void>
  // A lease on one key across every process sharing the storage, answering what lets it go; storage one process keeps needs none.
  lock?(key: string): Promise<() => Promise<void>>
}

export type Settings = Record<string, any>

// The addresses a studio's page may be served from, to be answered with CORS: a list, or read from a host's `env` (a
// list separated by commas), as a Worker's settings come with each request.
export type Origins = string[] | ((env: Settings) => string | string[] | undefined)

// Who a request came in as, by the claim its auth reads (an email unless told otherwise), none for a script; who it
// is to the studio's roles; and, from an auth that gives roles, its role across the studio and whether it's an admin.
export interface SignedIn extends Who {
  person?: string
  role?: Role
  admin?: boolean
}

// What a request may do: `on` only where its auth gives roles, else it's a publisher and an admin, as before roles.
export interface Access extends Who {
  on: boolean
  role: Role
  admin: boolean
}

export interface Auth {
  (request: Request, env: Settings): boolean | SignedIn | Promise<boolean | SignedIn>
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

// `role`, the least a request needs for it; none for what's published, which is open.
export interface Route {
  method: string
  path: string
  role?: Role
}

// `rest` is what a path ending in `*` matched, `params` each `:name` in it, decoded; `person`, who's signed in, for a
// route that records who did something; `access`, what they may do, for any route behind the lock.
export interface RouteContext extends Host {
  rest: string
  params: Record<string, string>
  store: Store
  person?: string
  access?: Access
}

export type RouteAnswer = (request: Request, context: RouteContext) => Promise<Response>

export interface Handler {
  (request: Request, host: HostWithPage): Promise<Response>
  fetch(request: Request, host: Host): Promise<Response | undefined>
  routes(): Route[]
}

export type {
  DraftedKind as Kind,
  Fonts,
  HistoryEntry,
  Image,
  KeptImage,
  Library,
  ListedLibrary,
  Revisions,
  Snapshot,
  TrashedLibrary,
} from '@curlytail/sdk/api'

export type ModuleRouteContext = Omit<RouteContext, 'store'> & { store: ModuleStore }

export type ModuleRouteAnswer = (request: Request, context: ModuleRouteContext) => Promise<Response>

// A route's `role` is the least it needs, a viewer for a GET and an editor for any other unless it says.
export interface ModuleRouter {
  get(path: string, answer: ModuleRouteAnswer, role?: Role): void
  post(path: string, answer: ModuleRouteAnswer, role?: Role): void
  put(path: string, answer: ModuleRouteAnswer, role?: Role): void
  delete(path: string, answer: ModuleRouteAnswer, role?: Role): void
}

export type ModuleContext = ModuleServices

// A module's own store for the request whose route's context (any module's) it's given.
export type OwnStore = (context: AskedIn) => ModuleStore

export interface ServerModule {
  name: string
  routes?(router: ModuleRouter, context: ModuleContext): void
  published?(router: ModuleRouter, context: ModuleContext): void
  provides?: Record<string, unknown> | ((own: OwnStore) => Record<string, unknown>)
  settingsProblem?(part: unknown): string | undefined
  summary?(store: ModuleStore, library: string): Promise<unknown>
}
