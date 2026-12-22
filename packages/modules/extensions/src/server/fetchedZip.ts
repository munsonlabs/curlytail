import { isExtensionAddress, MAX_EXTENSION_BYTES } from '@curlytail/core/extensions'
import { fetchPublicHost, readAtMost } from '@curlytail/sdk/addresses'
import type { ExtensionsServerOptions } from '../types/index'

const FETCH_MS = 15_000

const TOO_BIG = `It's over ${MAX_EXTENSION_BYTES / 1024 / 1024} MB: an extension is at most that, zipped`

const refusal = (url: URL) =>
  isExtensionAddress(url.href) ? undefined : 'An extension’s address is https://…, or http://localhost while it’s being made'

// A studio on this machine may fetch from it, as the extension's being made there; any other never from a private host.
export const fetchZipFrom: NonNullable<ExtensionsServerOptions['fetch']> = (url, { onThisMachine }) => {
  const options = { signal: AbortSignal.timeout(FETCH_MS), headers: { accept: 'application/zip, */*' } }
  if (!onThisMachine) return fetchPublicHost(url, { ...options, refuse: refusal })
  const refused = refusal(new URL(url))
  return refused ? Promise.reject(new Error(refused)) : fetch(url, options)
}

// A zip's bytes from its address, for the page to unzip, as a page can seldom read another site's files; or why not.
export async function fetchedZip(fetchZip: NonNullable<ExtensionsServerOptions['fetch']>, url: unknown, onThisMachine: boolean) {
  if (typeof url !== 'string' || !URL.canParse(url)) return { error: 'Send the zip’s address: { url }.' }
  try {
    const answer = await fetchZip(url, { onThisMachine })
    if (!answer.ok) return { error: `${url} answered ${answer.status}.` }
    const { bytes, cut } = await readAtMost(answer, MAX_EXTENSION_BYTES)
    return cut ? { error: `${TOO_BIG}.` } : { zip: bytes }
  } catch (error) {
    return { error: `${url} couldn't be fetched: ${(error as Error).message}.` }
  }
}
