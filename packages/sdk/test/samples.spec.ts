import { describe, expect, it } from 'vite-plus/test'
import { feedsOf, feedsWithIds, keptSamples, mergeSamples } from '@curlytail/sdk/api'

describe('a library’s samples as kept', () => {
  it('give each feed an id of its own from its label or its place, never all, and leave out one with no address', () => {
    const feeds = [
      { url: ' https://example.com/home.json ', label: 'Home' },
      { url: 'https://example.com/a.json' },
      { label: 'None' },
      { url: 'https://example.com/b.json', label: 'Home' },
      { url: 'https://example.com/c.json', label: 'All' },
    ]
    expect(feedsWithIds(feeds).map(({ id }) => id)).toEqual(['home', 'feed-2', 'home-2', 'all-2'])
    expect(feedsWithIds(feeds)[0]).toEqual({ id: 'home', url: 'https://example.com/home.json', label: 'Home' })
  })

  it('read the one address a library kept before it could have more feeds as its one feed', () => {
    expect(feedsOf({ url: 'https://example.com/feed.json' })).toEqual([{ id: 'feed-1', url: 'https://example.com/feed.json' }])
  })

  it('keep only what there is, and merge lists, each sample once', () => {
    expect(keptSamples({ feeds: [], list: [] })).toEqual({})
    expect(
      mergeSamples([
        [{ id: 'a' }, { id: 'b' }],
        [{ id: 'a', title: 'again' }, 'plain', 'plain'],
      ]),
    ).toEqual([{ id: 'a' }, { id: 'b' }, 'plain'])
  })
})
