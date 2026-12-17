import { isExtensionAddress, MAX_EXTENSION_BYTES } from '@curlytail/core/extensions'
import { fetchPublicHost } from '@munsonlabs/sitereader/hosts'
import type { ExtensionsServerOptions } from '../types/index'

const FETCH_MS = 15_000

const TOO_BIG = `It's over ${MAX_EXTENSION_BYTES / 1024 / 1024} MB: an extension is at most that, zipped`

const refusal = (url: URL) =>
  isExtensionAddress(url.href) ? undefined : 'An extension’s address is https://…, or http://localhost while it’s being made'

// A studio on this machine may fetch from it, as the extension's being made there; any other never from a private host.
export const fetchZipFrom: NonNullable<ExtensionsServerOptions['fetch']> = (url, { local }) => {
  const options = { signal: AbortSignal.timeout(FETCH_MS), headers: { accept: 'application/zip, */*' } }
  if (!local) return fetchPublicHost(url, { ...options, refuse: refusal })
  const refused = refusal(new URL(url))
  return refused ? Promise.reject(new Error(refused)) : fetch(url, options)
}

// A zip's bytes from its address, for the page to unzip, as a page can seldom read another site's files; or why not.
export async function fetchedZip(fetchZip: NonNullable<ExtensionsServerOptions['fetch']>, url: unknown, local: boolean) {
  if (typeof url !== 'string' || !URL.canParse(url)) return { error: 'Send the zip’s address: { url }.' }
  try {
    const answer = await fetchZip(url, { local })
    if (!answer.ok) return { error: `${url} answered ${answer.status}.` }
    if (Number(answer.headers.get('content-length')) > MAX_EXTENSION_BYTES) return { error: `${TOO_BIG}.` }
    const zip = new Uint8Array(await answer.arrayBuffer())
    return zip.length > MAX_EXTENSION_BYTES ? { error: `${TOO_BIG}.` } : { zip }
  } catch (error) {
    return { error: `${url} couldn't be fetched: ${(error as Error).message}.` }
  }
}
