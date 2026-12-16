import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget } from '@curlytail/core'
import { matchDefinition, readDefinition, validateDefinition } from '@curlytail/core/editing'
import { samples, storiesKit, widgets } from 'stories-kit'
import type { StoriesContext, Story } from 'stories-kit'

const story = (id: string) => samples.find((sample) => sample.id === id)!

function readerContext(subscriber = false) {
  const saved = new Set<string>()
  const opened: string[] = []
  const context: StoriesContext = {
    saved,
    subscriber,
    viewArticle: (id) => opened.push(id),
    toggleSave: (id) => (saved.has(id) ? saved.delete(id) : saved.add(id)),
  }
  return { context, opened, saved }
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
