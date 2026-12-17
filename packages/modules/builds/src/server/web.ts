import { fetchPublicHost } from '@curlytail/sdk/addresses'
import { ServerError } from '@curlytail/sdk/server'
import type { Fetch, InstallReader } from '../types/index'

// An address that never answers mustn't hold a request up.
const READ_MS = 10_000

// The server reads an app's address, which an editor names, so only a public one unless the studio's on this machine.
export function webReader(given?: Fetch, onThisMachine = false): InstallReader {
  function read(url: string, headers: Record<string, string> = {}) {
    const options = { headers, signal: AbortSignal.timeout(READ_MS) }
    if (given) return given(url, options)
    return onThisMachine ? fetch(url, options) : fetchPublicHost(url, options)
  }

  async function json(url: string): Promise<unknown> {
    const answer = await read(url, { accept: 'application/json' })
    if (!answer.ok) throw new ServerError(`${url} answered ${answer.status}`, 502)
    return answer.json()
  }

  async function text(url: string): Promise<string | undefined> {
    const answer = await read(url).catch(() => undefined)
    return answer?.ok ? answer.text() : undefined
  }

  return { json, text }
}
