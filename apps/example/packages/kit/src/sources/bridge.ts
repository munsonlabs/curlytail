import type { Bridge, Story } from 'example-bridge'

export const bridgeOf = (context: unknown) => context as Bridge | undefined

// The page's stories with these ids, in their order: an id the page hasn't is left out.
export const storiesWithIds = (context: unknown, ids: string[]): Story[] =>
  ids.flatMap((id) => bridgeOf(context)?.stories.find((story) => story.id === id) ?? [])
