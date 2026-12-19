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

  // A server that never answered is status 0.
  const reach = (path: string, init?: RequestInit) =>
    fetch(at(path), init).catch(() => {
      throw new ServerError(`${at(path) || path} didn’t answer: is the server up?`, 0)
    })

  // What the server refused is its own sentence, with its status (a 409 is someone's save since).
  async function refusal(response: Response): Promise<ServerError> {
    const answer = (await response.json().catch(() => ({}))) as { error?: unknown }
    return new ServerError(typeof answer.error === 'string' ? answer.error : `The server answered ${response.status}.`, response.status)
  }

  // An answer with nothing in it is `{}`. One that isn't JSON came from something other than a studio's API, as a static
  // host answering every address with its page does.
  async function jsonOf<Answer>(response: Response, path: string): Promise<Answer> {
    const text = await response.text()
    if (!text) return {} as Answer
    try {
      return JSON.parse(text) as Answer
    } catch {
      const said = `${at(path) || path} answered ${response.status} with something that isn't JSON: is it the studio's API?`
      throw new ServerError(said, response.status)
    }
  }

  async function send(method: string, path: string, body?: unknown): Promise<Response> {
    const response = await reach(path, { method, headers: await sent(), ...(body !== undefined && { body: JSON.stringify(body) }) })
    if (response.ok) return response
    if (response.status === 401) unauthorized?.()
    throw await refusal(response)
  }

  const api = async <Answer = unknown>(method: string, path: string, body?: unknown): Promise<Answer> =>
    jsonOf<Answer>(await send(method, path, body), path)

  // What's published is public: read as an app reads it, with no login, which a server on another address only
  // answers for anyone.
  async function readPublic<Answer = unknown>(path: string): Promise<Answer> {
    const response = await reach(path)
    if (!response.ok) throw await refusal(response)
    return jsonOf<Answer>(response, path)
  }

  const bytes = async (method: string, path: string, body?: unknown) => new Uint8Array(await (await send(method, path, body)).arrayBuffer())

  // A page asks for the same thing from two places as it opens; while one's on its way, the other joins it.
  const reading = inFlight()
  const readShared = <Answer = unknown>(path: string) => reading(path, () => api<Answer>('GET', path))
  const readPublished = <Answer = unknown>(path: string) => reading(`published ${path}`, () => readPublic<Answer>(path))

  // A button pressed twice makes one change.
  const once = inFlight()

  // Sent with the login, its Response as it is, for an answer read as it comes.
  const raw = async (path: string, init: RequestInit = {}) =>
    fetch(at(path), { ...init, headers: { ...(await sent()), ...(init.headers as Record<string, string>) } })

  return { api, bytes, readShared, readPublished, once, raw }
}

export type Requests = ReturnType<typeof createRequests>
