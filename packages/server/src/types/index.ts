import type { Role } from '@curlytail/sdk/api'
import type { McpTool } from '@curlytail/sdk/mcp'
import type { AskedIn, ModuleServices, ServerServices } from '@curlytail/sdk/server'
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

export type Env = Record<string, any>

// Who a request came in as, by the claim its auth reads (an email unless told otherwise), none for a script; who it
// is to the studio's roles; and, from an auth that gives roles, its role across the studio and whether it's an admin.
export interface SignedIn extends Who {
  person?: string
  role?: Role
  admin?: boolean
}

// What a request may do: `roles` only where its auth gives them, else it's a publisher and an admin, as before roles.
export interface Access extends Who {
  roles: boolean
  role: Role
  admin: boolean
}

// Where a client that signs people in itself (an agent's connector) gets a token for this API: the provider's issuer.
export interface SignInAt {
  issuer: string
}

export interface Auth {
  (request: Request, env: Env): boolean | SignedIn | Promise<boolean | SignedIn>
  // What a refused request is asked to send (`WWW-Authenticate`), answered 401; without it, a 403.
  asksFor?: string
  // Where its tokens come from, for `/.well-known/oauth-protected-resource`; nothing where none do.
  signInAt?: (env: Env) => SignInAt | undefined
}

/** What a host gives the handler for each request. */
export interface ServerHost {
  storage: Storage
  env?: Env
  // A Worker's `ctx.waitUntil`: what a route hands it keeps running once whoever asked has gone, where a Worker would
  // otherwise stop it. Elsewhere there's none, and nothing is stopped.
  waitUntil?: (work: Promise<unknown>) => void
}

// `role`, the least a request needs for it; none for what's published, which is open.
export interface Route {
  method: string
  path: string
  role?: Role
}

// `rest` is what a path ending in `*` matched, `params` each `:name` in it, decoded; `person`, who's signed in, for a
// route that records who did something; `access`, what they may do, for any route behind the sign-in.
export interface RouteContext extends ServerHost {
  rest: string
  params: Record<string, string>
  store: Store
  person?: string
  access?: Access
}

export type RouteAnswer = (request: Request, context: RouteContext) => Promise<Response>

export interface Handler {
  fetch(request: Request, host: ServerHost): Promise<Response | undefined>
  routes(): Route[]
}

export type ModuleRouteContext = Omit<RouteContext, 'store'> & { store: ModuleStore }

export type ModuleRouteAnswer = (request: Request, context: ModuleRouteContext) => Promise<Response>

// A route's `role` is the least it needs, a viewer for a GET and an editor for any other unless it says.
export interface ModuleRouter {
  get(path: string, answer: ModuleRouteAnswer, role?: Role): void
  post(path: string, answer: ModuleRouteAnswer, role?: Role): void
  put(path: string, answer: ModuleRouteAnswer, role?: Role): void
  delete(path: string, answer: ModuleRouteAnswer, role?: Role): void
}

// A module's own store for the request whose route's context (any module's) it's given.
export type OwnStore = (context: AskedIn) => ModuleStore

// What a module's MCP tools are made with: its route's context, with the request's role in the library `/mcp/<library>`
// names (else across the studio).
// `origin` is the API's, as the request reached it: a whole address a tool answers is under it.
export type ModuleToolContext = ModuleRouteContext & { role?: Role; origin: string }

// A module's tools for an agent connected to `/mcp`, made for each request as the person it names; and what the agent
// reads of them as it connects.
export interface ModuleMcp {
  instructions?: string
  tools(context: ModuleToolContext, modules: ModuleServices): McpTool[] | Promise<McpTool[]>
}

export interface ServerModule {
  name: string
  mcp?: ModuleMcp
  routes?(router: ModuleRouter, modules: ModuleServices): void
  published?(router: ModuleRouter, modules: ModuleServices): void
  provides?: Partial<ServerServices> | ((own: OwnStore, modules: ModuleServices) => Partial<ServerServices>)
  settingsProblem?(part: unknown): string | undefined
  summary?(store: ModuleStore, library: string): Promise<unknown>
}
