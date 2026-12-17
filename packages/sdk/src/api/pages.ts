import type { PageChannel } from './preview'
import { ALL_FEEDS } from './samples'

export const LIBRARY_PLACEHOLDER = '{library}'
export const STUDIO_PLACEHOLDER = '{studio}'
export const FEED_PLACEHOLDER = '{feed}'

export function pageAt(url: string | undefined, library?: string, channel: PageChannel = 'live', feed = ALL_FEEDS): string | undefined {
  if (!url) return undefined
  if (!library) return url.includes(LIBRARY_PLACEHOLDER) ? undefined : url.replaceAll(FEED_PLACEHOLDER, ALL_FEEDS)
  const named = url.replaceAll(LIBRARY_PLACEHOLDER, encodeURIComponent(library)).replaceAll(FEED_PLACEHOLDER, encodeURIComponent(feed))
  const page = new URL(named)
  page.searchParams.set('library', library)
  if (channel === 'live') page.searchParams.delete('channel')
  else page.searchParams.set('channel', channel)
  return page.href
}
