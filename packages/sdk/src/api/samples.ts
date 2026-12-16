export const MOST_FEEDS = 12

// No feed's id, so it can stand for every feed together.
export const ALL_FEEDS = 'all'

export interface Feed {
  id: string
  url: string
  label?: string
}

export interface FeedAddress {
  url?: unknown
  label?: unknown
}

export interface KeptSamples {
  feeds?: Feed[]
  list?: unknown[]
}

type SampleKey = (sample: unknown) => unknown

function idFrom(label: string | undefined, place: number): string {
  const slug = (label ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || `feed-${place}`
}

const hasAddress = (feed: FeedAddress | undefined): feed is FeedAddress & { url: string } => typeof feed?.url === 'string' && feed.url.trim() !== ''

export function feedsWithIds(feeds: (FeedAddress | undefined)[] = []): Feed[] {
  const taken = new Set([ALL_FEEDS])
  return feeds.filter(hasAddress).map((feed, index) => {
    const label = typeof feed.label === 'string' && feed.label.trim() ? feed.label.trim() : undefined
    const base = idFrom(label, index + 1)
    let id = base
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}`
    taken.add(id)
    return { id, url: feed.url.trim(), ...(label && { label }) }
  })
}

// A library kept before it could have more feeds kept one address, `url`.
export const feedsOf = (kept: { feeds?: FeedAddress[]; url?: string } = {}) => feedsWithIds(kept.feeds ?? (kept.url ? [{ url: kept.url }] : []))

function keyerOf(sampleKey: SampleKey = (sample) => (sample as { id?: unknown } | undefined)?.id) {
  return (sample: unknown) => {
    const key = sampleKey(sample)
    return key === undefined || key === null ? `json:${JSON.stringify(sample)}` : `key:${JSON.stringify(key)}`
  }
}

export function mergeSamples(lists: unknown[][], sampleKey?: SampleKey): unknown[] {
  const seen = new Set<string>()
  const keyOf = keyerOf(sampleKey)
  return lists.flat().filter((sample) => {
    const key = keyOf(sample)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function feedOfSample(loaded: { id: string; list?: unknown[] }[] = [], sampleKey?: SampleKey) {
  const keyOf = keyerOf(sampleKey)
  const from = new Map<string, string>()
  for (const feed of loaded) for (const sample of feed.list ?? []) if (!from.has(keyOf(sample))) from.set(keyOf(sample), feed.id)
  return (sample: unknown) => from.get(keyOf(sample))
}

export const keptSamples = ({ feeds = [], list = [] }: { feeds?: FeedAddress[]; list?: unknown[] } = {}): KeptSamples => ({
  ...(feeds.length && { feeds: feedsWithIds(feeds) }),
  ...(list.length && { list }),
})
