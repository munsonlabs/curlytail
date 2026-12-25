import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { developmentBridge } from 'example-bridge'
import type { FeedPage, Story } from 'example-bridge'
import { exampleKit, frontLayout, samples, timelineLayout, widgets } from 'example-kit'
import App from '../src/App.vue'

const STUDIO = 'https://studio.example.com'
const PAGE_SIZE = 15
const pageOf = (page: number) => samples.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
const LAST = Math.ceil(samples.length / PAGE_SIZE)

// What's live of `library` on the studio the install beside the page names, as a channel's index and its files.
function serve({
  library = 'example',
  definitions = widgets,
  layouts = [timelineLayout, frontLayout],
}: { library?: string; definitions?: Definition[]; layouts?: LayoutDefinition[] } = {}) {
  const { index, files } = createPublication(exampleKit, definitions)
  const live: Record<string, string> = {
    ...files,
    'index.json': JSON.stringify({ ...index, layouts: 'layouts.json' }),
    'layouts.json': JSON.stringify(layouts),
  }
  const asked: string[] = []
  vi.stubGlobal('fetch', async (url: URL | string) => {
    const address = new URL(url, location.href)
    asked.push(address.href)
    if (address.pathname === '/curlytail/app.json') return Response.json({ format: 1, id: 'example', version: 'v1', studio: STUDIO })
    if (address.origin !== STUDIO) return new Response('<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    const text = live[address.pathname.replace(`/published/${library}/`, '')]
    return new Response(text ?? '{}', { status: text === undefined ? 404 : 200 })
  })
  return asked
}

// The feed's pages as the pretend native side reads them, each answered when the test says, or at once.
function feedPages({ held = false, failing = [] as number[] } = {}) {
  const asked: number[] = []
  const waiting: (() => void)[] = []
  const readPage = (address: string) => {
    const page = Number(/feed-(\d+)\.json$/.exec(address)?.[1])
    asked.push(page)
    const answer = (): FeedPage | undefined =>
      failing.includes(page) ? undefined : { stories: pageOf(page), ...(page < LAST && { next: `feed-${page + 1}.json` }) }
    return held ? new Promise<FeedPage | undefined>((resolve) => waiting.push(() => resolve(answer()))) : Promise.resolve(answer())
  }
  return { readPage, asked, answer: () => waiting.shift()?.() }
}

// An IntersectionObserver the test moves: every story near at once, and the end of the timeline when it says.
class Screen {
  static watched: { element: Element; heard: IntersectionObserverCallback }[] = []
  static endIsNear(near = true) {
    for (const { element, heard } of Screen.watched)
      if (element.classList.contains('timeline-sentinel')) heard([{ isIntersecting: near } as IntersectionObserverEntry], {} as never)
  }
  constructor(private heard: IntersectionObserverCallback) {}
  observe(element: Element) {
    Screen.watched.push({ element, heard: this.heard })
    if (!element.classList.contains('timeline-sentinel'))
      queueMicrotask(() => this.heard([{ isIntersecting: true } as IntersectionObserverEntry], this as never))
  }
  disconnect() {
    Screen.watched = Screen.watched.filter((each) => each.heard !== this.heard)
  }
}

// Until `check` passes, as long as the page can take to draw on a busy machine: its first page, or the last of six
// asked for one after another.
const drawn = (check: () => void) => vi.waitFor(async () => (await flushPromises(), check()), { timeout: 10_000 })

const mounted: ReturnType<typeof mount>[] = []

async function opened({
  observer = Screen as unknown,
  pages = feedPages(),
  served = {},
  publication,
}: { observer?: unknown; pages?: ReturnType<typeof feedPages>; served?: Parameters<typeof serve>[0]; publication?: string } = {}) {
  const asked = serve(served)
  vi.stubGlobal('IntersectionObserver', observer ?? undefined)
  history.replaceState(null, '', '/')
  const opening: string[] = []
  const bridge = developmentBridge({
    publication,
    stories: pageOf(1),
    next: 'https://news.example.com/feed-2.json',
    readPage: pages.readPage,
    open: (id) => opening.push(id),
  })
  const page = mount(App, { props: { bridge }, attachTo: document.body })
  mounted.push(page)
  await drawn(() => expect(page.find('[data-story] [data-widget]').exists() && !page.find('[data-story] .story-skeleton').exists()).toBe(true))
  return { page, bridge, asked, opening, pages }
}

const shown = (page: ReturnType<typeof mount>) => page.findAll('[data-story]').map((story) => story.attributes('data-story'))
const slotOf = (page: ReturnType<typeof mount>, story: string) =>
  page.get(`[data-story="${story}"]`).element.closest('[data-slot]')?.getAttribute('data-slot')
const settled = async () => {
  for (let tick = 0; tick < 5; tick++) await flushPromises()
}

afterEach(() => {
  while (mounted.length) mounted.pop()!.unmount()
  Screen.watched = []
  vi.unstubAllGlobals()
  delete globalThis.curlytailApp
  document.body.innerHTML = ''
})

describe('the example app’s page', () => {
  it('reads its install, then what’s live from the studio it names, its layouts and components, and each widget its stories need', async () => {
    const { asked } = await opened()
    const published = asked.filter((address) => address.startsWith(STUDIO)).map((address) => address.replace(`${STUDIO}/published/example/`, ''))
    expect(asked[0]).toBe(`${location.origin}/curlytail/app.json`)
    expect(published[0]).toBe('index.json')
    expect(published).toContain('layouts.json')
    expect(published).toContainEqual(expect.stringMatching(/^widgets\/story-card\.\w+\.json$/))
    expect(published).toContainEqual(expect.stringMatching(/^widgets\/live-blog\.\w+\.json$/))
  })

  it('draws the library the bridge names as its publication', async () => {
    const { asked } = await opened({ publication: 'north', served: { library: 'north' } })
    expect(asked).toContain(`${STUDIO}/published/north/index.json`)
  })

  it('draws its widgets with no header of its own, as an app embedded in another', async () => {
    const { page } = await opened()
    expect(page.find('header').exists()).toBe(false)
    expect(page.find('h1').exists()).toBe(false)
    expect(page.find('[data-story] [data-widget]').exists()).toBe(true)
  })

  it('lays the stories out by the library’s first layout whose rule holds: the timeline, opening with the search', async () => {
    const { page } = await opened()
    expect(['search', 'waterfront', 'latest-edition', 'storm-live', 'catch-up'].map((story) => slotOf(page, story))).toEqual([
      'search',
      'lead',
      'edition',
      'live',
      'catch-up',
    ])
    expect(slotOf(page, 'rail-strike')).toBe('main')
  })

  it('draws each story with the widget its data matches, in a column when the library has no layout', async () => {
    const { page } = await opened({ served: { layouts: [] } })
    expect(page.findAll('[data-skipped]').map((one) => one.text())).toEqual([])
    expect(page.find('.timeline').classes('is-laid-out')).toBe(false)
    const drawnBy = (story: string) => page.get(`[data-story="${story}"] [data-widget]`).attributes('data-widget')
    expect(['rail-strike', 'storm-live', 'search', 'coast-gallery', 'mayor-quote'].map(drawnBy)).toEqual([
      'article-card',
      'live-blog',
      'search',
      'gallery-card',
      'pull-quote',
    ])
  })

  it('opens a story tapped through the bridge, as the app does', async () => {
    const { page, opening } = await opened()
    await page.get('[data-story="rail-strike"] [data-node-id="card"]').trigger('click')
    expect(opening).toEqual(['rail-strike'])
  })
})

describe('the page, read to its end', () => {
  it('asks for the next page as the reader nears the end, a skeleton while it comes, then draws it', async () => {
    const pages = feedPages({ held: true })
    const { page, bridge } = await opened({ pages })
    expect(shown(page)).toHaveLength(PAGE_SIZE)
    Screen.endIsNear()
    await settled()
    expect([pages.asked, bridge.loadingMore, page.find('[aria-label="Loading more stories"] .story-skeleton').exists()]).toEqual([[2], true, true])
    Screen.endIsNear(false)
    pages.answer()
    await drawn(() => expect(shown(page)).toContain(pageOf(2)[0]!.id))
    expect(page.find('[aria-label="Loading more stories"]').exists()).toBe(false)
  })

  it('goes on asking while the end stays near, a page at a time, and stops cleanly at the last', async () => {
    const pages = feedPages()
    const { page, bridge } = await opened({ pages })
    Screen.endIsNear()
    await drawn(() => expect(bridge.more).toBe(false))
    await settled()
    expect(pages.asked).toEqual(Array.from({ length: LAST - 1 }, (_, index) => index + 2))
    expect(bridge.stories.map((story: Story) => story.id)).toEqual(samples.map((story) => story.id))
    expect(page.get('.timeline-end').text()).toBe('That’s everything for now.')
  })

  it('asks for nothing until the end is near', async () => {
    const pages = feedPages()
    await opened({ pages })
    Screen.endIsNear(false)
    await settled()
    expect(pages.asked).toEqual([])
  })

  it('says so when a page doesn’t load, and asks again when the reader tries again', async () => {
    const pages = feedPages({ failing: [2] })
    const { page } = await opened({ pages })
    Screen.endIsNear()
    await drawn(() => expect(page.find('.timeline-end').exists()).toBe(true))
    expect(page.get('.timeline-end').text()).toBe('The next stories didn’t load. Try again')
    expect(pages.asked).toEqual([2])
    await page.get('.timeline-more').trigger('click')
    await settled()
    expect(pages.asked).toEqual([2, 2])
  })

  it('offers More stories on a page with no IntersectionObserver, drawing every story at once', async () => {
    const pages = feedPages()
    const { page } = await opened({ observer: null, pages })
    expect(page.find('[data-story] .story-skeleton').exists()).toBe(false)
    await page.get('.timeline-more').trigger('click')
    await drawn(() => expect(shown(page)).toHaveLength(PAGE_SIZE * 2))
    expect(pages.asked).toEqual([2])
  })
})

describe('the page, when the library can’t be drawn', () => {
  it('says why it drew nothing for a widget from a newer Curlytail, and draws the rest', async () => {
    const [search, feed] = ['search', 'feed'].map((id) => widgets.find((widget) => widget.id === id)!)
    const newer = { ...search!, id: 'newer-search', name: 'Newer search', version: 3 }
    const { page } = await opened({ served: { definitions: [newer, feed!], layouts: [] } })
    expect(page.get('[data-skipped="newer-search"]').text()).toMatch(/^Newer search didn’t load: Made with a newer Curlytail \(widget version 3\)/)
    expect(page.find('[data-story="search"] [data-widget]').exists()).toBe(false)
    expect(page.get('[data-story="sport-feed"] [data-widget]').attributes('data-widget')).toBe('feed')
  })

  it('says why when the studio its install names has nothing live', async () => {
    serve()
    vi.stubGlobal('fetch', async (url: URL | string) =>
      new URL(url, location.href).pathname === '/curlytail/app.json'
        ? Response.json({ format: 1, version: 'v1', studio: STUDIO })
        : new Response('', { status: 404 }),
    )
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const page = mount(App, { props: { bridge: developmentBridge({ stories: pageOf(1) }) } })
    mounted.push(page)
    await drawn(() => expect(page.find('.timeline-note.is-problem').exists()).toBe(true))
    expect(page.get('.timeline-note.is-problem').text()).toBe('The library didn’t load: /published/example/index.json answered 404')
  })
})
