import { developmentBridge } from './development'
import { nativeBridge } from './native'
import type { HeraldBridge, HeraldNative, HeraldStory } from './types'

export interface StartOptions {
  page?: { heraldNative?: HeraldNative; location: { href: string; search: string } }
  open?: (id: string) => void
}

async function storiesAt(liveDomain: URL): Promise<HeraldStory[]> {
  const answer = await fetch(new URL('feed.json', liveDomain)).catch(() => undefined)
  const feed = answer?.ok ? ((await answer.json()) as { stories?: HeraldStory[] }) : undefined
  return feed?.stories ?? []
}

// In the app, its native side's; in a browser, the development bridge, with the stories of `?live_domain=` (`/samples/`).
export async function startBridge({
  page = globalThis as unknown as NonNullable<StartOptions['page']>,
  open,
}: StartOptions = {}): Promise<HeraldBridge> {
  if (page.heraldNative) return nativeBridge(page.heraldNative)
  const asked = new URLSearchParams(page.location.search)
  const liveDomain = new URL(`${(asked.get('live_domain') ?? '/samples').replace(/\/+$/, '')}/`, page.location.href)
  return developmentBridge({
    publication: asked.get('publication') ?? undefined,
    subscriber: asked.has('subscriber'),
    stories: await storiesAt(liveDomain),
    open,
  })
}
