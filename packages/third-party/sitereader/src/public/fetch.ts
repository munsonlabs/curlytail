import { assertPublic } from './address'
import type { FetchedBytes, FetchedText } from '../types'

/** Fetching from a public address only: each redirect is checked to be public too, and only a few are followed. */

const MAX_REDIRECTS = 3

/** A public address's answer, once it's a page rather than a redirect, with where it ended up. */
async function publicResponse(href: string, signal: AbortSignal | undefined): Promise<{ url: URL; response: Response }> {
  let url = new URL(href)
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    await assertPublic(url)
    const response = await fetch(url, { redirect: 'manual', signal, headers: { 'User-Agent': 'Mozilla/5.0 (sitereader)' } })
    const location = response.headers.get('location')
    if (response.status >= 300 && response.status < 400 && location) {
      url = new URL(location, url)
      continue
    }
    if (!response.ok) throw new Error(`${url.href} answered ${response.status}`)
    return { url, response }
  }
  throw new Error(`${href} redirects too often.`)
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
