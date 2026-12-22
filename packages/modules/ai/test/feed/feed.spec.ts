// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { spreadOf, summariseFeed } from '../../src/feed'

interface Item {
  entry: { id: string; type: string; classes: string[]; title: string; ids?: string[]; hasVideo?: boolean; colours?: object }
  feed?: string
}

const story = (id: string, type: string, classes: string[] = [], extra: Partial<Item['entry']> = {}): Item => ({
  entry: { id, type, classes: ['paper-daily', ...classes], title: `A long headline for ${id}`, ...extra },
})
const key = (item: Item) => item.entry.id
const articles = Array.from({ length: 12 }, (_, i) =>
  story(`a${i}`, 'article', i < 4 ? ['layout-large'] : i < 7 ? ['sections-reaction'] : [], { hasVideo: i === 0 }),
)
const feed = [
  story('c1', 'carousel', [], { ids: ['a0', 'a1'] }),
  ...articles,
  story('h1', 'header'),
  story('h2', 'header'),
  story('g1', 'group', [], { ids: ['c1'], colours: { background: '#1d1d1b' } }),
]

describe('summariseFeed', () => {
  const summary = summariseFeed(feed, key)

  it('finds the fields that switch between a few values, with how many items have each', () => {
    expect(summary.samples).toBe(16)
    expect(summary.fields.find((field) => field.path === 'entry.type')?.values).toEqual({ article: 12, header: 2, carousel: 1, group: 1 })
    expect(summary.fields.find((field) => field.path === 'entry.hasVideo')?.values).toEqual({ false: 11, true: 1 })
  })

  it('leaves out what’s each item’s own (an id, a headline) or every item’s (a class they all have)', () => {
    const paths = summary.fields.map((field) => field.path)
    expect(paths).not.toContain('entry.id')
    expect(paths).not.toContain('entry.title')
    expect(summary.tags[0]?.values).not.toHaveProperty('paper-daily')
  })

  it('finds the words several items share in a list, and the lists that name other items', () => {
    expect(summary.tags).toEqual([{ path: 'entry.classes', values: { 'layout-large': 4, 'sections-reaction': 3 } }])
    expect(summary.lists).toEqual([{ path: 'entry.ids', samples: 2 }])
  })

  it('names an item by its id when it’s given no key', () => {
    expect(summariseFeed([{ id: 'a' }, { id: 'b', related: ['a'] }]).lists).toEqual([{ path: 'related', samples: 1 }])
  })
})

describe('spreadOf', () => {
  it('is all of them when there are few enough', () => {
    expect(spreadOf(feed, 20, key)).toEqual(feed)
  })

  it('takes one of each kind before a second of any, so the rare ones are in', () => {
    const picked = spreadOf(feed, 6, key)
    expect(picked).toHaveLength(6)
    expect(new Set(picked.map((item) => item.entry.type))).toEqual(new Set(['carousel', 'group', 'header', 'article']))
    expect(picked.flatMap((item) => item.entry.classes)).toEqual(expect.arrayContaining(['layout-large', 'sections-reaction']))
  })

  it('has some of every feed in, a small one’s as well as a large one’s', () => {
    const fromTwo = [...articles.map((item) => ({ ...item, feed: 'news' })), { ...story('s1', 'article'), feed: 'sport' }]
    expect(spreadOf(fromTwo, 3, key, (item) => item.feed).some((item) => item.feed === 'sport')).toBe(true)
  })
})
