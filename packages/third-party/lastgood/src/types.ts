// The Cache API as a Worker has it (`caches.default`), or anything that keeps a response by its request.
export interface ResponseCache {
  match(request: Request): Promise<Response | undefined>
  put(request: Request, response: Response): Promise<void>
}

export interface ThroughCacheOptions {
  // Given the copy being kept, where a Worker lets it finish after answering (`ctx.waitUntil`); else it's awaited.
  waitUntil?: (keeping: Promise<unknown>) => void
  // How long the edge keeps a copy of an answer that can change, to serve when the origin can't answer.
  keptFor?: number
}
