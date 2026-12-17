import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { matchDefinition, readDefinition, validateDefinition } from '@curlytail/core/editing'
import { createContext, samples, storiesKit, widgets } from 'stories-kit'
import type { StoriesContext, Story } from 'stories-kit'

const story = (id: string) => samples.find((sample) => sample.id === id)!

function readerContext(subscriber = false) {
  const opened: string[] = []
  const context = createContext({ subscriber, viewArticle: (id) => opened.push(id) })
  return { context, opened, saved: context.saved }
}

const drawn = (data: Story, context: StoriesContext) => mount(Widget, { props: { kit: storiesKit, definitions: widgets, data, context } })

describe('the stories kit', () => {
  it('has widgets that draw with it, every one without a problem', () => {
    expect(widgets.map((widget) => [widget.id, validateDefinition(storiesKit, widget)])).toEqual([
      ['article-card', []],
      ['pull-quote', []],
      ['briefing', []],
    ])
  })

  it('has a widget for each sample story but the video', () => {
    expect(samples.map((sample) => [sample.id, matchDefinition(sample, widgets)?.id])).toEqual([
      ['rail-strike', 'article-card'],
      ['mayor', 'pull-quote'],
      ['morning', 'briefing'],
      ['harbour', 'article-card'],
      ['king-tide', undefined],
      ['cup-final', 'article-card'],
      ['rates', 'article-card'],
      ['festival', 'article-card'],
      ['allotments', 'article-card'],
    ])
  })

  it('opens a story tapped, and saves one, through the app’s context', async () => {
    const { context, opened, saved } = readerContext()
    const card = drawn(story('rail-strike'), context)
    await card.get('[data-node-id="card"]').trigger('click')
    await card.get('[data-node-id="save"]').trigger('click')
    expect([opened, [...saved]]).toEqual([['rail-strike'], ['rail-strike']])
  })

  it('opens a premium story only for a subscriber: its guard refuses anyone else', async () => {
    const reader = readerContext()
    await drawn(story('harbour'), reader.context).get('[data-node-id="card"]').trigger('click')
    expect(reader.opened).toEqual([])
    const subscriber = readerContext(true)
    await drawn(story('harbour'), subscriber.context).get('[data-node-id="card"]').trigger('click')
    expect(subscriber.opened).toEqual(['harbour'])
  })

  it('gives a page that names nothing of its own stand-ins: saving works, opening does nothing', () => {
    const context = createContext()
    context.toggleSave('rail-strike')
    expect([[...context.saved], context.subscriber]).toEqual([['rail-strike'], false])
    expect(() => context.viewArticle('rail-strike')).not.toThrow()
  })

  it('tags a story with its section, and says Breaking, in red, when it is', () => {
    const { context } = readerContext()
    const tagOf = (id: string) => drawn(story(id), context).get('.section-tag[data-node-id="section"]')
    expect([tagOf('harbour').text(), tagOf('harbour').classes('is-breaking')]).toEqual(['City', false])
    expect([tagOf('rail-strike').text(), tagOf('rail-strike').classes('is-breaking')]).toEqual(['Breaking', true])
  })

  it('draws its icons from Lucide, and its own mark from the kit', () => {
    expect(storiesKit.icons).toMatchObject({ base: 'lucide', custom: { 'stories-mark': expect.stringContaining('<svg') } })
    expect(Object.keys(storiesKit.blocks)).toEqual(expect.arrayContaining(['Icon', 'SectionTag', 'Quote']))
  })

  it('says a premium story is for subscribers, and a briefing’s items one by one', () => {
    const { context } = readerContext()
    expect(drawn(story('harbour'), context).get('[data-node-id="premium"]').text()).toBe('Subscribers')
    expect(
      drawn(story('morning'), context)
        .findAll('[data-node-id="item"]')
        .map((item) => item.text()),
    ).toEqual(['Rail strike off', 'Harbour scheme approved', 'Sun all week'])
  })

  it('draws the pull quote, published before Quote’s text became its words, under the new name', () => {
    const pullQuote = widgets.find((widget) => widget.id === 'pull-quote')!
    expect(readDefinition(storiesKit, pullQuote).changes).toEqual([`Quote's "text" is "words"`])
    const quote = drawn(story('mayor'), readerContext().context)
    expect([quote.get('.quote-words').text(), quote.get('.quote-by').text()]).toEqual(['We will not be building on the green belt.', 'The mayor'])
  })

  it('sizes a quote’s words by the Quote’s own token, a title’s unless a theme says otherwise', () => {
    expect(storiesKit.tokens).toEqual([expect.objectContaining({ name: 'quote-size', default: 'var(--w-title-size)' })])
    expect(drawn(story('mayor'), readerContext().context).get('.w-root').attributes('style')).toContain('--w-quote-size: var(--w-title-size)')
  })
})
