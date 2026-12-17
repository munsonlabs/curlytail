import { ACCEPT_PROGRESS, isProgressStream, readAnswer } from '@munsonlabs/ghostwriter/client'
import { CALLS, type CallName } from '../../calls'
import type { AiCall, CallOptions } from '../../types/index'

// An AI's routes at `url`: a Curlytail AI with its token, or the studio's own (`url` its server's, no token). A call
// given `onProgress` asks to hear how it's getting on; one that can't say answers all at once.
export function createAiClient({ url, token }: { url: string; token?: string }) {
  async function call(path: string, body?: unknown, { signal, onProgress }: CallOptions = {}) {
    const response = await fetch(`${url.replace(/\/+$/, '')}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(onProgress && { Accept: ACCEPT_PROGRESS }),
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
      signal,
    })
    if (response.ok && isProgressStream(response)) return readAnswer(response, onProgress, 'The AI stopped before it answered.')
    const answer = (await response.json().catch(() => ({}))) as { error?: string }
    if (!response.ok) throw new Error(answer.error ?? `The AI answered ${response.status}.`)
    return answer
  }
  const calls = Object.fromEntries(
    Object.entries(CALLS).map(([name, path]) => [name, ((request, options) => call(path, request, options)) satisfies AiCall]),
  ) as Record<CallName, AiCall>
  return { ping: () => call('/api/ping'), calls }
}

export type AiClient = ReturnType<typeof createAiClient>
