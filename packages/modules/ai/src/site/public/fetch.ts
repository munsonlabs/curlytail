import { fetchCheckingRedirects, readAtMost } from '@curlytail/sdk/addresses'
import { assertPublic } from './address'
import type { FetchedBytes, FetchedText } from '../types'

// Each redirect's name is looked up and checked to be public too; only `anyHostBytes` reads any address.

const HEADERS = { 'User-Agent': 'Mozilla/5.0 (sitereader)' }

const anyHost = async () => {}

/** An address's answer, once it's a page rather than a redirect, with where it ended up. */
async function answerAt(href: string, signal: AbortSignal | undefined, check = assertPublic): Promise<{ url: URL; response: Response }> {
  const { url, response } = await fetchCheckingRedirects(href, check, { signal, headers: HEADERS })
  if (!response.ok) throw new Error(`${url.href} answered ${response.status}`)
  return { url, response }
}

/** A public page's text, no more than `most` characters of it, read no further than four bytes a character. */
export async function publicText(href: string, signal: AbortSignal | undefined, most: number): Promise<FetchedText> {
  const { url, response } = await answerAt(href, signal)
  const { bytes } = await readAtMost(response, most * 4)
  return { url, text: new TextDecoder().decode(bytes).slice(0, most) }
}

/** A public file's bytes: refused when it's over `most` bytes, since part of a file is no use. */
export async function publicBytes(href: string, signal: AbortSignal | undefined, most: number): Promise<FetchedBytes> {
  return bytesAt(href, signal, most, assertPublic)
}

/** A file's bytes from any address, this machine's included: only for one the person running it named. */
export async function anyHostBytes(href: string, signal: AbortSignal | undefined, most: number): Promise<FetchedBytes> {
  return bytesAt(href, signal, most, anyHost)
}

async function bytesAt(href: string, signal: AbortSignal | undefined, most: number, check: typeof assertPublic): Promise<FetchedBytes> {
  const { url, response } = await answerAt(href, signal, check)
  const { bytes, cut } = await readAtMost(response, most)
  if (cut) throw new Error(`${url.href} is over ${most} bytes.`)
  return { url, bytes }
}
