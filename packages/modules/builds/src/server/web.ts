import { fetchPublicHost, readAtMost } from '@curlytail/sdk/addresses'
import { ServerError } from '@curlytail/sdk/server'
import type { Fetch, InstallReader } from '../types/index'

// An address that never answers mustn't hold a request up, nor one that answers without end fill the server's memory.
const READ_MS = 10_000
const MOST_BYTES = 5 * 1024 * 1024

// The server reads an app's address, which an editor names, so only a public one unless the studio's on this machine.
export function webReader(given?: Fetch, onThisMachine = false): InstallReader {
  function read(url: string, headers: Record<string, string> = {}) {
    const options = { headers, signal: AbortSignal.timeout(READ_MS) }
    if (given) return given(url, options)
    return onThisMachine ? fetch(url, options) : fetchPublicHost(url, options)
  }

  async function textOf(answer: Response): Promise<string | undefined> {
    const { bytes, cut } = await readAtMost(answer, MOST_BYTES)
    return cut ? undefined : new TextDecoder().decode(bytes)
  }

  async function json(url: string): Promise<unknown> {
    const answer = await read(url, { accept: 'application/json' })
    if (!answer.ok) throw new ServerError(`${url} answered ${answer.status}`, 502)
    const text = await textOf(answer)
    if (text === undefined) throw new ServerError(`${url} is over ${MOST_BYTES / 1024 / 1024} MB`, 502)
    return JSON.parse(text)
  }

  async function text(url: string): Promise<string | undefined> {
    const answer = await read(url).catch(() => undefined)
    return answer?.ok ? textOf(answer) : undefined
  }

  return { json, text }
}
