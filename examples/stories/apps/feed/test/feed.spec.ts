import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { homeLayout, storiesKit, widgets } from 'stories-kit'
import App from '../src/App.vue'

const STUDIO = 'https://studio.example.com'
const INSTALL: { webviews: Record<string, string> } & Record<string, unknown> = {
  format: 1,
  id: 'stories',
  version: 'v1',
  studio: STUDIO,
  webviews: { 'story-page': 'v1/webviews/story-page/' },
}

// What's live of `stories` on the studio the install names, as a channel's index and its files; an icon's SVG for any other.
function serve(
  { definitions = widgets, layouts = [homeLayout] }: { definitions?: Definition[]; layouts?: LayoutDefinition[] } = {},
  install = INSTALL,
) {
  const { index, files } = createPublication(storiesKit, definitions)
  const live: Record<string, string> = {
    ...files,
    'index.json': JSON.stringify({ ...index, layouts: 'layouts.json' }),
    'layouts.json': JSON.stringify(layouts),
  }
  const asked: string[] = []
  // Every story near enough to draw at once, as a page with no IntersectionObserver has them.
  vi.stubGlobal('IntersectionObserver', undefined)
  vi.stubGlobal('fetch', async (url: URL | string) => {
    const address = new URL(url, location.href)
    asked.push(address.href)
    if (address.pathname === '/curlytail/app.json') return Response.json(install)
    if (address.origin !== STUDIO) return new Response('<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    const text = live[address.pathname.replace('/published/stories/', '')]
    return new Response(text ?? '{}', { status: text === undefined ? 404 : 200 })
  })
  return asked
}

const mounted: ReturnType<typeof mount>[] = []

async function opened(served = {}, install?: typeof INSTALL) {
  const asked = serve(served, install)
  const pages: string[] = []
  const page = mount(App, { props: { openPage: (address: string) => pages.push(address) }, attachTo: document.body })
  mounted.push(page)
  await vi.waitFor(
    async () => {
      await flushPromises()
      expect(page.find('[data-story] [data-widget]').exists() && !page.find('.lazy-story.is-waiting').exists()).toBe(true)
    },
    { timeout: 5000 },
  )
  await flushPromises()
  return { page, asked, pages }
}

const drawnBy = (page: ReturnType<typeof mount>) =>
  page
    .findAll('.lazy-story')
    .map((story) => [story.attributes('data-story'), story.element.querySelector('[data-widget]')?.getAttribute('data-widget')])
const slotOf = (page: ReturnType<typeof mount>, story: string) =>
  page.get(`[data-story="${story}"]`).element.closest('[data-slot]')?.getAttribute('data-slot')

afterEach(() => {
  while (mounted.length) mounted.pop()!.unmount()
  vi.unstubAllGlobals()
  delete globalThis.curlytailApp
  document.body.innerHTML = ''
})

describe('the feed', () => {
  it('reads its install, then what’s live from the studio it names, and each widget its stories need once', async () => {
    const { asked } = await opened()
    const published = asked.filter((address) => address.startsWith(STUDIO)).map((address) => address.replace(`${STUDIO}/published/stories/`, ''))
    expect(asked[0]).toBe(`${location.origin}/curlytail/app.json`)
    expect(published.slice(0, 2)).toEqual(['index.json', 'layouts.json'])
    expect(published.slice(2).sort()).toEqual([
      expect.stringMatching(/^widgets\/article-card\.\w+\.json$/),
      expect.stringMatching(/^widgets\/briefing\.\w+\.json$/),
      expect.stringMatching(/^widgets\/pull-quote\.\w+\.json$/),
    ])
  })

  it('lays the stories out by the library’s home layout: the breaking one leads, the briefing and the quote beside it', async () => {
    const { page } = await opened()
    expect(['rail-strike', 'morning', 'mayor', 'harbour'].map((story) => slotOf(page, story))).toEqual(['lead', 'briefing', 'quote', 'feature'])
  })

  it('lays them out by the first layout whose rule holds, whatever its id, and a subscriber’s by theirs', async () => {
    const front = { ...homeLayout, id: 'front-page' }
    const forSubscribers = { ...homeLayout, id: 'subscribers', match: [{ path: 'app.subscriber', op: 'eq', value: true }] }
    const { page } = await opened({ layouts: [forSubscribers, front] })
    expect(slotOf(page, 'rail-strike')).toBe('lead')
  })

  it('draws each story with the widget its data matches, and the video, which none matches, its own way', async () => {
    const { page } = await opened({ layouts: [] })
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
    expect(page.get('[data-story="king-tide"] .lazy-story-plain').text()).toBe('videoWatch: the king tide floods the promenade')
  })

  it('draws a widget as it’s live now', async () => {
    const [articleCard, ...rest] = widgets
    const renamed = structuredClone(articleCard!)
    renamed.root.children!.find((node) => node.id === 'save')!.props = { label: 'Keep' }
    const { page } = await opened({ definitions: [renamed, ...rest] })
    expect(page.get('[data-story="rail-strike"] [data-node-id="save"]').text()).toBe('Keep')
  })

  it('opens a story on the story page installed beside it, a premium one only once the reader subscribes', async () => {
    const { page, pages } = await opened()
    await page.get('[data-story="harbour"] [data-node-id="card"]').trigger('click')
    expect(pages).toEqual([])
    await page.get('.feed-subscribe').trigger('click')
    // In the subscribers' band now, drawn again there.
    await vi.waitFor(async () => (await flushPromises(), page.get('[data-story="harbour"] [data-node-id="card"]')))
    await page.get('[data-story="harbour"] [data-node-id="card"]').trigger('click')
    expect(pages).toEqual([`${location.origin}/curlytail/v1/webviews/story-page/?library=stories&story=harbour`])
  })

  it('says which story it would open when its install has no story page', async () => {
    const { page, pages } = await opened({}, { ...INSTALL, webviews: {} })
    await page.get('[data-story="rail-strike"] [data-node-id="card"]').trigger('click')
    expect([pages, page.get('.feed-note').text()]).toEqual([[], 'Opened “Rail strike called off after late-night talks”'])
  })

  it('keeps the stories saved under Saved, counted on its tab', async () => {
    const { page } = await opened()
    await page.get('[data-story="rail-strike"] [data-node-id="save"]').trigger('click')
    expect(page.get('[data-story="rail-strike"] [data-node-id="save"]').attributes('aria-pressed')).toBe('true')
    const saved = page.findAll('[role="tab"]')[1]!
    expect(saved.text()).toBe('Saved1')
    await saved.trigger('click')
    expect(page.findAll('.lazy-story').map((story) => story.attributes('data-story'))).toEqual(['rail-strike'])
  })

  it('gives a subscriber the stories for subscribers in a band of their own', async () => {
    const { page } = await opened()
    await page.get('.feed-subscribe').trigger('click')
    await vi.waitFor(async () => (await flushPromises(), page.get('[data-story="rates"] [data-widget]')))
    expect(['harbour', 'rates'].map((story) => slotOf(page, story))).toEqual(['premium', 'premium'])
  })

  it('says why it drew nothing for a widget from a newer Curlytail, and draws the rest', async () => {
    const [articleCard, pullQuote, briefing] = widgets
    const newer = { ...pullQuote!, version: 3 }
    const { page } = await opened({ definitions: [articleCard!, newer, briefing!], layouts: [] })
    expect(page.get('[data-skipped="pull-quote"]').text()).toMatch(
      /^Pull quote didn’t load: Made with a newer Curlytail \(widget version 3\): this one reads up to version 2/,
    )
    expect(page.find('[data-story="mayor"] [data-widget]').exists()).toBe(false)
  })

  it('says why when the studio its install names has nothing live', async () => {
    serve()
    vi.stubGlobal('fetch', async (url: URL | string) =>
      new URL(url, location.href).pathname === '/curlytail/app.json' ? Response.json(INSTALL) : new Response('', { status: 404 }),
    )
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const page = mount(App)
    mounted.push(page)
    await vi.waitFor(async () => {
      await flushPromises()
      expect(page.find('.feed-note.is-problem').exists()).toBe(true)
    })
    expect(page.get('.feed-note.is-problem').text()).toBe('The library didn’t load: /published/stories/index.json answered 404')
  })
})
