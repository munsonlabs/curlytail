import type { Reader } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { wholeAddresses } from './addresses'
import { isStory } from './isStory'

// A feed's stories as the page has its own: each a story, its addresses whole, carrying the feed it came from.
export function storiesFromFeed(answer: unknown, url: string): Story[] {
  const stories = (answer as { stories?: unknown } | undefined)?.stories
  if (!Array.isArray(stories)) return []
  return stories.filter(isStory).map((story) => ({ feed: url, ...(wholeAddresses(story, url) as Story) }))
}

// What a widget fetching a feed reads it with (`"reader": "feed"`): another feed, drawn inline.
export const feedReader: Reader = {
  label: 'A story feed',
  read: (answer, { url }) => storiesFromFeed(answer, url),
}
