/**
 * Website addresses in text, without fetching anything, so a page can use them as well as Node: the site a request
 * names, what someone typed in an address field and what's wrong with it, a site's name and domain, and whether two addresses are one site's.
 */

/** Endings a bare host is known by: `example.com` reads as a site, `story.title` as a field. */
const ENDINGS = 'com|org|net|io|uk|news|tv|fm|de|fr|nl|ie|eu|ch|se|dk|au|ca|nz|app|dev|media|info'
const ADDRESS = /\bhttps?:\/\/[^\s<>"'`]+/i
const HOST = new RegExp(`(?<![\\w@./-])(?:[a-z0-9-]+\\.)+(?:${ENDINGS})(?:/[^\\s<>"'\`]*)?(?![\\w-])`, 'i')

/** Without what a sentence puts after an address: "like example.com." or "(see example.com)". */
const withoutPunctuation = (address: string) => address.replace(/[.,;:!?)\]]+$/, '')

/**
 * The website a request names, as an address to fetch, or none: a full one (`https://example.com/news`), or a bare
 * host with a well-known ending (`example.co.uk`).
 */
export function siteIn(prompt: string): string | undefined {
  const full = prompt.match(ADDRESS)?.[0]
  if (full) return withoutPunctuation(full)
  const host = prompt.match(HOST)?.[0]
  return host && `https://${withoutPunctuation(host)}`
}

/** A site's host, to name it by: `example.com` for `https://www.example.com/news`. */
export const siteName = (address: string): string => new URL(address).hostname.replace(/^www\./, '')

/** Second-level endings that aren't a site's own name: `example.co.uk`'s site is `example.co.uk`, not `co.uk`. */
const SHARED_SECOND_LEVELS = new Set(['co', 'com', 'org', 'net', 'ac', 'gov', 'edu'])

/** The domain a site's addresses share: `example.com` for `app.example.com`, `example.co.uk` for `www.example.co.uk`. */
export function siteDomain(address: string): string {
  const labels = new URL(address).hostname.split('.')
  const ending = labels[labels.length - 1]
  const secondLevel = labels[labels.length - 2]
  const shared = labels.length > 2 && ending.length === 2 && SHARED_SECOND_LEVELS.has(secondLevel)
  return labels.slice(shared ? -3 : -2).join('.')
}

/** Whether two addresses are the same site's: its website and its app's feed, say. Neither, when one isn't an address. */
export function sameSite(first: string | undefined, second: string | undefined): boolean {
  if (first === undefined || second === undefined) return false
  try {
    return siteDomain(first) === siteDomain(second)
  } catch {
    return false
  }
}

/**
 * What's wrong with an http or https address as someone types it in a field, in a sentence, or nothing: an empty field
 * has nothing wrong with it.
 */
export function webAddressProblem(typed: string | undefined): string | undefined {
  const text = typed?.trim()
  if (!text) return undefined
  if (/\s/.test(text) || !URL.canParse(text)) return 'Not an address: it starts https://'
  return ['http:', 'https:'].includes(new URL(text).protocol) ? undefined : 'An http or https address.'
}

/** A website as someone types it in an address field ("example.com", "https://www.example.com/news"): its host, or none until it is one. */
export function typedSite(typed: string | undefined): string | undefined {
  const text = typed?.trim()
  if (!text || /\s/.test(text)) return undefined
  try {
    const { hostname } = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
    return hostname.includes('.') ? hostname.replace(/^www\./, '') : undefined
  } catch {
    return undefined
  }
}
