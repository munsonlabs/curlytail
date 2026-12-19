import { ServerError } from '../server/serverError'

export type SentHeaders = Record<string, string> | (() => Record<string, string> | Promise<Record<string, string>>)

export interface RequestsOptions {
  base?: string
  headers?: SentHeaders
  // Told of a 401, a sign-in run out, before it's thrown.
  unauthorized?: () => void
}

// What's on its way by key is joined, not sent again; once it's answered, the next is sent as ever.
function inFlight() {
  const pending = new Map<string, Promise<unknown>>()
  return <Answer>(key: string, start: () => Promise<Answer>): Promise<Answer> => {
    if (!pending.has(key))
      pending.set(
        key,
        start().finally(() => pending.delete(key)),
      )
    return pending.get(key) as Promise<Answer>
  }
}

export function createRequests({ base = '', headers = {}, unauthorized }: RequestsOptions = {}) {
  const at = (path: string) => `${base.replace(/\/$/, '')}${path}`
  const sent = async (): Promise<Record<string, string>> => ({
    'Content-Type': 'application/json',
    ...(typeof headers === 'function' ? await headers() : headers),
  })

  // What the server refused is its own sentence, with its status (a 409 is someone's save since); one that never
  // answered is status 0.
  async function send(method: string, path: string, body?: unknown): Promise<Response> {
    const init = { method, headers: await sent(), ...(body !== undefined && { body: JSON.stringify(body) }) }
    const response = await fetch(at(path), init).catch(() => {
      throw new ServerError(`${at(path) || path} didn’t answer: is the server up?`, 0)
    })
    if (response.ok) return response
    if (response.status === 401) unauthorized?.()
    const answer = (await response.json().catch(() => ({}))) as { error?: unknown }
    throw new ServerError(typeof answer.error === 'string' ? answer.error : `The server answered ${response.status}.`, response.status)
  }

  const api = async <Answer = any>(method: string, path: string, body?: unknown): Promise<Answer> =>
    (await send(method, path, body)).json().catch(() => ({}) as Answer)

  // What's published is public: read as an app reads it, with no login, which a server on another address only
  // answers for anyone.
  async function readPublic<Answer = any>(path: string): Promise<Answer> {
    const response = await fetch(at(path)).catch(() => {
      throw new ServerError(`${at(path) || path} didn’t answer: is the server up?`, 0)
    })
    if (!response.ok) throw new ServerError(`The server answered ${response.status}.`, response.status)
    return (await response.json()) as Answer
  }

  const bytes = async (method: string, path: string, body?: unknown) => new Uint8Array(await (await send(method, path, body)).arrayBuffer())

  // A page asks for the same thing from two places as it opens; while one's on its way, the other joins it.
  const reading = inFlight()
  const readShared = <Answer = any>(path: string) => reading(path, () => api<Answer>('GET', path))
  const readPublished = <Answer = any>(path: string) => reading(`published ${path}`, () => readPublic<Answer>(path))

  // A button pressed twice makes one change.
  const once = inFlight()

  // Sent with the login, its Response as it is, for an answer read as it comes.
  const raw = async (path: string, init: RequestInit = {}) =>
    fetch(at(path), { ...init, headers: { ...(await sent()), ...(init.headers as Record<string, string>) } })

  return { api, bytes, readShared, readPublished, once, raw }
}

export type Requests = ReturnType<typeof createRequests>
