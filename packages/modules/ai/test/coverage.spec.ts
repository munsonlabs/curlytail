import { describe, expect, it } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { summariseFeed } from '@munsonlabs/feedshape'
import { coverageAdvice, kindField, repetitionAdvice, scoreLibrary, splitAdvice } from '@curlytail/ai/requests'
import { text, widget } from './fixtures'

const byline = (id: string) => ({ id, type: 'Stack', children: [text(`${id}-name`, 'item.author'), text(`${id}-time`, 'item.ago')] })
const samples = [
  { id: 'a', type: 'article', author: 'Ada', ago: '1h' },
  { id: 'b', type: 'article', author: 'Bo', ago: '2h' },
  { id: 'c', type: 'video', author: 'Cy', ago: '3h' },
  { id: 'd', type: 'video', author: 'Di', ago: '4h' },
  { id: 'e', type: 'quote', author: 'Ed', ago: '5h' },
]
const article = widget('article', 'article', [text('title', 'item.title'), byline('by')])
const video = widget('video', 'video', [text('caption', 'item.title'), byline('credit')])

describe('whether a library draws its data', () => {
  it('finds the field that says what a sample is, inside what it holds too', () => {
    expect(kindField(samples, summariseFeed(samples))).toBe('type')
    const nested = [{ entry: { id: 'x', type: 'article' } }, { entry: { id: 'y', type: 'video' } }]
    expect(kindField(nested)).toBe('entry.type')
  })

  it('tells a feed with no type apart by a field every sample has, or by nothing', () => {
    const untyped = [
      { id: 'a', section: 'news', feedid: 'home' },
      { id: 'b', section: 'sport' },
    ]
    const fields = (...paths: string[]) => ({ samples: 2, tags: [], lists: [], fields: paths.map((path) => ({ path, values: {} })) })
    expect(kindField(untyped, fields('feedid', 'section'))).toBe('section')
    expect(kindField(untyped, fields('feedid'))).toBeUndefined()
  })

  it('names the samples nothing draws, a line for each kind', () => {
    expect(coverageAdvice(samples, [article], 'type')).toEqual([
      'Nothing draws 2 of the samples whose "type" is "video": make a widget whose match takes them, or widen one\'s',
      'Nothing draws 1 of the samples whose "type" is "quote": make a widget whose match takes them, or widen one\'s',
    ])
    expect(coverageAdvice(samples, [article, video, widget('quote', 'quote', [])], 'type')).toEqual([])
  })
})

describe('a piece widgets repeat', () => {
  it('is said once, the largest, as something to make a component of', () => {
    expect(repetitionAdvice([article, video])).toEqual([
      '"article" and "video" each have the same piece (the Stack "by" and what\'s in it): make it a component, before them, and use it in each',
    ])
  })

  it('isn’t one widget’s alone, a block or two, or a component’s own', () => {
    const small = (id: string, type: string) => widget(id, type, [text(`${id}-t`, 'item.title')])
    expect(repetitionAdvice([article])).toEqual([])
    expect(repetitionAdvice([small('x', 'article'), small('y', 'video')])).toEqual([])
    expect(repetitionAdvice([article, { ...video, kind: 'component' }])).toEqual([])
  })
})

describe('a part drawn twice', () => {
  it('is said when one copy is switched on by the test that picks a variant', () => {
    const twice: Definition = {
      ...widget('story', 'article', [
        { id: 'big', type: 'Image', bind: { src: 'item.image' }, if: 'item.lead' },
        { id: 'small', type: 'Image', bind: { src: 'item.image' } },
      ]),
      variants: [{ id: 'lead', when: { if: 'item.lead' } }],
    }
    expect(splitAdvice([twice])).toEqual([
      expect.stringMatching(/^"story": "big" and "small" draw the same thing, and "big" is shown by the "if" that picks the variant "lead"/),
    ])
  })
})

describe('a library’s score', () => {
  it('counts what it’s made of, and how much of the data it draws', () => {
    const component: Definition = { version: 2, id: 'byline', kind: 'component', root: byline('b') }
    const uses = widget('article', 'article', [{ id: 'by', type: 'byline' }])
    expect(scoreLibrary([component, uses, { ...video, variants: [{ id: 'wide' }] }], samples, 'type')).toEqual({
      widgets: 2,
      components: 1,
      componentUses: 1,
      variants: 1,
      samplesDrawn: 4,
      samples: 5,
      kindsDrawn: 2,
      kinds: 3,
      repeatedPieces: 0,
    })
  })
})
