import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import type { Definition, Publication } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { storiesKit, widgets } from 'stories-kit'
import App from '../src/App.vue'

/** The feed's server, answering what's published under /published/, and saying what it was asked for. */
function serve(files: Publication['files']) {
  const asked: string[] = []
  vi.stubGlobal('fetch', async (url: URL) => {
    const name = url.pathname.replace(/^\/published\//, '')
    asked.push(name)
    const text = files[name]
    return new Response(text ?? '{}', { status: text === undefined ? 404 : 200 })
  })
  return asked
}

const published = (definitions: Definition[] = widgets) => createPublication(storiesKit, definitions).files

async function opened(files = published()) {
  const asked = serve(files)
  const page = mount(App)
  await flushPromises()
  return { page, asked }
}

const drawnBy = (page: ReturnType<typeof mount>) =>
  page
    .findAll('.feed-story')
    .map((story) => [story.attributes('data-story'), story.element.querySelector('[data-widget]')?.getAttribute('data-widget')])

afterEach(() => vi.unstubAllGlobals())

describe('the feed', () => {
  it('draws each story with the widget its data matches, and nothing for the video', async () => {
    const { page } = await opened()
    expect(drawnBy(page)).toEqual([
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

  it('fetches the index, then each widget a story needs once, and none for the video', async () => {
    const { asked } = await opened()
    expect(asked[0]).toBe('index.json')
    expect(asked.slice(1).sort()).toEqual([
      expect.stringMatching(/^widgets\/article-card\.\w+\.json$/),
      expect.stringMatching(/^widgets\/briefing\.\w+\.json$/),
      expect.stringMatching(/^widgets\/pull-quote\.\w+\.json$/),
    ])
  })

  it('draws a widget as it was published again', async () => {
    const [articleCard, ...rest] = widgets
    const renamed = structuredClone(articleCard)
    renamed.root.children!.find((node) => node.id === 'save')!.props = { label: 'Keep' }
    const { page } = await opened(published([renamed, ...rest]))
    expect(page.get('[data-story="rail-strike"] [data-node-id="save"]').text()).toBe('Keep')
  })

  it('opens a story tapped, a premium one only once the reader subscribes: the kit’s guard asks', async () => {
    const { page } = await opened()
    await page.get('[data-story="harbour"] [data-node-id="card"]').trigger('click')
    expect(page.find('.feed-opened').exists()).toBe(false)
    await page.get('.feed-subscribe').trigger('click')
    await page.get('[data-story="harbour"] [data-node-id="card"]').trigger('click')
    expect(page.get('.feed-opened').text()).toBe('Opened “Harbour redevelopment clears its final hurdle”')
  })

  it('saves a story through the Save button, which then shows it pressed', async () => {
    const { page } = await opened()
    const save = () => page.get('[data-story="rail-strike"] [data-node-id="save"]')
    await save().trigger('click')
    expect(save().attributes('aria-pressed')).toBe('true')
  })

  it('draws the pull quote as it was published, before Quote’s text became its words', async () => {
    const { page } = await opened()
    expect(page.get('[data-story="mayor"] .quote-words').text()).toBe('We will not be building on the green belt.')
  })

  it('draws a briefing’s highlight inside it with the widget its data matches, loaded as it’s drawn', async () => {
    const [articleCard, pullQuote, briefing] = widgets
    const { page, asked } = await opened(published([articleCard!, briefing!, pullQuote!]))
    expect(page.get('[data-story="morning"] [data-widget="briefing"] [data-widget="pull-quote"] .quote-words').text()).toBe(
      'Not a cloud in sight until Sunday.',
    )
    expect(asked.filter((name) => name.includes('pull-quote'))).toHaveLength(1)
  })

  it('says why it drew nothing for a widget from a newer Curlytail, and draws the rest', async () => {
    const [articleCard, pullQuote, briefing] = widgets
    const newer = { ...pullQuote!, version: 3, root: { id: 'quote', type: 'Quote', bind: { words: 'story.quote', by: 'story.by' } } }
    const { page } = await opened(published([articleCard!, newer, briefing!]))
    expect(page.get('[data-skipped="pull-quote"]').text()).toBe(
      'Pull quote didn’t load: Made with a newer Curlytail (widget version 3): this one reads up to version 2',
    )
    expect(page.find('[data-story="mayor"] [data-widget]').exists()).toBe(false)
    expect(page.find('[data-story="rail-strike"] [data-widget]').exists()).toBe(true)
  })

  it('says why when the library didn’t load', async () => {
    const { page } = await opened({})
    expect(page.get('.feed-problem').text()).toBe('The library didn’t load: /published/index.json answered 404')
  })
})
