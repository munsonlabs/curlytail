import { fetchCheckingRedirects } from '@curlytail/sdk/addresses'
import { assertPublic } from './address'
import type { FetchedBytes, FetchedText } from '../types'

/** Fetching from a public address only: each redirect's name is looked up and checked to be public too. */

const HEADERS = { 'User-Agent': 'Mozilla/5.0 (sitereader)' }

/** A public address's answer, once it's a page rather than a redirect, with where it ended up. */
async function publicResponse(href: string, signal: AbortSignal | undefined): Promise<{ url: URL; response: Response }> {
  const { url, response } = await fetchCheckingRedirects(href, assertPublic, { signal, headers: HEADERS })
  if (!response.ok) throw new Error(`${url.href} answered ${response.status}`)
  return { url, response }
}

/** A public page's text, no more than `most` characters of it. */
export async function publicText(href: string, signal: AbortSignal | undefined, most: number): Promise<FetchedText> {
  const { url, response } = await publicResponse(href, signal)
  return { url, text: (await response.text()).slice(0, most) }
}

/** A public file's bytes: refused when it's over `most` bytes, since part of a file is no use. */
export async function publicBytes(href: string, signal: AbortSignal | undefined, most: number): Promise<FetchedBytes> {
  const { url, response } = await publicResponse(href, signal)
  if (Number(response.headers.get('content-length')) > most) throw new Error(`${url.href} is over ${most} bytes.`)
  const bytes = new Uint8Array(await response.arrayBuffer())
  if (bytes.length > most) throw new Error(`${url.href} is over ${most} bytes.`)
  return { url, bytes }
}
