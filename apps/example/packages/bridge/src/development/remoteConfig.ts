import type { Edition, FeedPage, PageView, Story } from '../types'

export interface RemoteConfig {
  publication?: string
  view: PageView
  subscriber: boolean
  devtools: boolean
  liveDomain: URL
  stories: Story[]
  next?: string
  editions: Edition[]
}

async function jsonAt<Answer>(url: URL): Promise<Answer | undefined> {
  const answer = await fetch(url).catch(() => undefined)
  return answer?.ok ? ((await answer.json().catch(() => undefined)) as Answer | undefined) : undefined
}

// A page of a feed, its `next` made whole against where it was read; nothing when it can't be read.
export async function feedPageAt(address: string | URL): Promise<FeedPage | undefined> {
  const url = new URL(address)
  const page = await jsonAt<{ stories?: Story[]; next?: string }>(url)
  if (!page) return undefined
  return { stories: page.stories ?? [], ...(page.next && { next: new URL(page.next, url).href }) }
}

// What a browser page tries: the first page of `?live_domain=`'s feed (else `/samples/`) and its editions, as the
// native side would fetch them; `?view=front` for the front page's grid, and `?publication=`, `?subscriber` and
// `?devtools` for who's reading and the panel.
export async function readRemoteConfig(location: { href: string; search: string }): Promise<RemoteConfig> {
  const asked = new URLSearchParams(location.search)
  const liveDomain = new URL(`${(asked.get('live_domain') ?? '/samples').replace(/\/+$/, '')}/`, location.href)
  const [feed, editions] = await Promise.all([
    feedPageAt(new URL('feed.json', liveDomain)),
    jsonAt<{ editions?: Edition[] }>(new URL('editions.json', liveDomain)),
  ])
  return {
    publication: asked.get('publication') ?? undefined,
    view: asked.get('view') === 'front' ? 'front' : 'timeline',
    subscriber: asked.has('subscriber'),
    devtools: asked.has('devtools'),
    liveDomain,
    stories: feed?.stories ?? [],
    ...(feed?.next && { next: feed.next }),
    editions: editions?.editions ?? [],
  }
}
