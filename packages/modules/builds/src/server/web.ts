import { ServerError } from '@curlytail/sdk/server'
import type { Fetch, InstallReader } from '../types/index'

// An address that never answers mustn't hold a request up.
const READ_MS = 10_000

export function webReader(given?: Fetch): InstallReader {
  const read = (url: string, init: RequestInit = {}) => (given ?? fetch)(url, { ...init, signal: AbortSignal.timeout(READ_MS) })

  async function json(url: string): Promise<unknown> {
    const answer = await read(url, { headers: { accept: 'application/json' } })
    if (!answer.ok) throw new ServerError(`${url} answered ${answer.status}`, 502)
    return answer.json()
  }

  async function text(url: string): Promise<string | undefined> {
    const answer = await read(url).catch(() => undefined)
    return answer?.ok ? answer.text() : undefined
  }

  return { json, text }
}
