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
  page: (request: Request) => Promise<Response> | Response
}
