export interface Storage {
  answers(): Promise<boolean>
  /** null when there's no such file */
  read(key: string): Promise<BodyInit | null>
  write(key: string, json: string): Promise<void>
}

export type Settings = Record<string, any>

export type Auth = (request: Request, env: Settings) => boolean | Promise<boolean>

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

// `rest` is what a path ending in `*` matched.
export type RouteAnswer = (request: Request, context: Host & { rest: string }) => Promise<Response>

export interface Handler {
  (request: Request, host: HostWithPage): Promise<Response>
  fetch(request: Request, host: Host): Promise<Response | undefined>
  routes(): Route[]
}
