import { ACCEPT_PROGRESS, isProgressStream, readAnswer } from '../../own-login/readAnswer'
import { CALLS, type CallName } from '../../calls'
import type { AiCall, CallOptions } from '../../types/index'

// How a request reaches the AI: to its address with its token, or through the studio's own client, with its login.
export type Send = (path: string, init: RequestInit) => Promise<Response>

export interface AiClientOptions {
  url?: string
  token?: string
  // In place of `url` and `token`: the studio's API, which answers the AI itself (`HOSTED_CALLS`).
  send?: Send
  paths?: Record<CallName, string>
}

const sendTo =
  (url: string, token?: string): Send =>
  (path, init) =>
    fetch(`${url.replace(/\/+$/, '')}${path}`, {
      ...init,
      headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(init.headers as Record<string, string>) },
    })

// An AI's routes: a Curlytail AI at `url` with its token, the studio's own server (`url` its server's, no token), or
// the studio's API answering them itself. Each call asks to hear how it's getting on, so a long one is heard all the
// way and never left waiting quietly for a minute; one that can't say answers all at once.
export function createAiClient({ url = '', token, send = sendTo(url, token), paths = CALLS }: AiClientOptions) {
  async function call(path: string, body?: unknown, { signal, onProgress }: CallOptions = {}) {
    const response = await send(path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { ...(body !== undefined && { 'Content-Type': 'application/json', Accept: ACCEPT_PROGRESS }) },
      ...(body !== undefined && { body: JSON.stringify(body) }),
      signal,
    })
    if (response.ok && isProgressStream(response)) return readAnswer(response, onProgress, 'The AI stopped before it answered.')
    const answer = (await response.json().catch(() => ({}))) as { error?: string }
    if (!response.ok) throw new Error(answer.error ?? `The AI answered ${response.status}.`)
    return answer
  }
  const calls = Object.fromEntries(
    (Object.keys(CALLS) as CallName[]).map((name) => [name, ((request, options) => call(paths[name], request, options)) satisfies AiCall]),
  ) as Record<CallName, AiCall>
  return { ping: () => call('/api/ping'), calls }
}
