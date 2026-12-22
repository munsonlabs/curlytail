import { isPrivateV4, isPrivateV6 } from './ranges'

const MAX_REDIRECTS = 3

// Each address asked is given this long unless the caller gives a signal of its own.
const FETCH_TIMEOUT_MS = 10_000

// Names only a network knows, never a site's on the public internet.
const LOCAL_NAME = /(?:^|\.)(?:localhost|local|internal|home\.arpa)$/

const IPV4 = /^\d+\.\d+\.\d+\.\d+$/

/**
 * Whether a host, as a URL's `hostname` has it, is this machine, its network, or no site's: told by how it's written,
 * with nothing looked up. The URL parser writes an address's numbers out (`2130706433` is `127.0.0.1`).
 */
export function isPrivateHost(hostname: string): boolean {
  const host = hostname
    .toLowerCase()
    .replace(/^\[|\]$/g, '')
    .replace(/\.$/, '')
  if (LOCAL_NAME.test(host)) return true
  if (host.includes(':')) return isPrivateV6(host)
  return IPV4.test(host) && isPrivateV4(host)
}

// What's sent there crosses a public network unencrypted, where anyone on the way may read it or answer in its place.
export function isPlainHttpToPublicHost(address: string): boolean {
  if (!URL.canParse(address)) return false
  const url = new URL(address)
  return url.protocol === 'http:' && !isPrivateHost(url.hostname)
}

export interface PublicHostFetch {
  signal?: AbortSignal
  headers?: Record<string, string>
  // A reason to refuse an address besides its host, asked of each redirect too.
  refuse?: (url: URL) => string | undefined
}

/**
 * An address's answer once it isn't a redirect, and the address that gave it. `check` throws for an address that
 * mustn't be fetched, and is asked of each redirect before it's followed, by hand, three at most.
 */
export async function fetchCheckingRedirects(
  href: string,
  check: (url: URL) => void | Promise<void>,
  { signal, headers }: Pick<PublicHostFetch, 'signal' | 'headers'> = {},
): Promise<{ url: URL; response: Response }> {
  let url = new URL(href)
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    await check(url)
    const response = await fetch(url, { redirect: 'manual', signal: signal ?? AbortSignal.timeout(FETCH_TIMEOUT_MS), headers })
    const location = response.headers.get('location')
    if (response.status < 300 || response.status >= 400 || !location) return { url, response }
    // Unread, a body holds its connection open until it's collected.
    await response.body?.cancel()
    url = new URL(location, url)
  }
  throw new Error(`${href} redirects too often`)
}

function checkPublicHost(url: URL, refuse: PublicHostFetch['refuse']) {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error(`Only http and https addresses: not ${url.protocol}`)
  if (isPrivateHost(url.hostname)) throw new Error(`${url.href} is on a private network`)
  const refused = refuse?.(url)
  if (refused) throw new Error(refused)
}

/**
 * An address's answer, fetched only from a host that isn't private as it's written, each redirect checked the same and
 * only a few followed; throws why it wouldn't. Only `fetch`, so it runs in a Worker as well as Node: a public name that
 * looks up to a private address isn't seen, which the host's own network rules are for.
 */
export async function fetchPublicHost(href: string, { signal, headers, refuse }: PublicHostFetch = {}): Promise<Response> {
  const { response } = await fetchCheckingRedirects(href, (url) => checkPublicHost(url, refuse), { signal, headers })
  return response
}
