import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createPublication } from '@curlytail/core/editing'
import { type FeedPage, developmentBridge } from 'example-bridge'
import { samples } from 'example-kit'
import { relatedLayout, storyPageWidgets } from 'example-kit/story-page'
import example from 'example-kit/studio'
import App from '../src/App.vue'

const STUDIO = 'https://studio.example.com'

// The install beside the page naming its studio, and the story page as it's live there for `example`.
function serve() {
  const { index, files } = createPublication(example.webviews!.find((webview) => webview.id === 'story-page')!.kit, storyPageWidgets)
  const live: Record<string, string> = {
    ...files,
    'index.story-page.json': JSON.stringify({ ...index, layouts: 'layouts.json' }),
    'layouts.json': JSON.stringify([relatedLayout]),
  }
  vi.stubGlobal('fetch', async (url: URL | string) => {
    const address = new URL(url, location.href)
    if (address.pathname === '/install/app.json') return Response.json({ version: 'v1', studio: STUDIO })
    if (address.origin !== STUDIO) return new Response('<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    const text = live[address.pathname.replace('/published/example/', '')]
    return new Response(text ?? '{}', { status: text === undefined ? 404 : 200 })
  })
}

async function shown(search: string, bridge = developmentBridge({ stories: samples })) {
  history.replaceState(null, '', `/install/v1/webviews/story-page/${search}`)
  const page = mount(App, { props: { bridge, install: '/install/' } })
  await vi.waitFor(async () => (await flushPromises(), expect(page.find('.story-page').exists()).toBe(true)))
  await flushPromises()
  return page
}

afterEach(() => vi.unstubAllGlobals())

describe('the story page', () => {
  it('draws the story its address names with the parts live for its library, from the studio its install names', async () => {
    serve()
    const page = await shown('?library=example&story=cycle-lanes')
    expect(page.get('[data-widget="story-page-header"] [data-node-id="title"]').text()).toBe('Cycle lanes aren’t a war on drivers. They’re a truce')
    expect(page.get('[data-widget="story-page-header"] [data-node-id="byline"]').text()).toBe('Tom Achebe')
    expect(page.find('[data-widget="story-page-body"] [data-node-id="standfirst"]').exists()).toBe(true)
  })

  it('lays out the related stories under it, those in its section first', async () => {
    serve()
    const page = await shown('?library=example&story=waterfront')
    const titles = page.findAll('[data-widget="related-card"] [data-node-id="title"]').map((title) => title.text())
    expect(titles[0]).toBe('Library opening hours extended over the winter')
    expect(titles).not.toContain('Waterfront redevelopment clears its final planning hurdle')
  })

  it('saves the story through the app’s bridge', async () => {
    serve()
    const bridge = developmentBridge({ stories: samples })
    const page = await shown('?library=example&story=waterfront', bridge)
    await page.get('[data-widget="story-page-header"] [data-node-id="save"]').trigger('click')
    expect([...bridge.saved]).toEqual(['waterfront'])
  })

  it('reads on through the feed until it has the story its address names', async () => {
    serve()
    const [first, ...rest] = samples
    const bridge = developmentBridge({
      stories: [first!],
      next: 'https://news.example.com/feed-2.json',
      readPage: async () => ({ stories: rest }),
    })
    const page = await shown('?library=example&story=cycle-lanes', bridge)
    expect(page.get('[data-widget="story-page-header"] [data-node-id="title"]').text()).toBe('Cycle lanes aren’t a war on drivers. They’re a truce')
  })

  it('stops reading on when a page of the feed can’t be read, until the reader tries again', async () => {
    serve()
    const [first, ...rest] = samples
    const readPage = vi.fn(async (): Promise<FeedPage> => {
      throw new Error('The feed is down')
    })
    const bridge = developmentBridge({ stories: [first!], next: 'https://news.example.com/feed-2.json', readPage })
    history.replaceState(null, '', '/install/v1/webviews/story-page/?library=example&story=cycle-lanes')
    const page = mount(App, { props: { bridge, install: '/install/' } })
    await vi.waitFor(() => expect(page.text()).toContain('The feed’s next page didn’t load.'))
    await flushPromises()
    expect(readPage).toHaveBeenCalledTimes(1)
    readPage.mockResolvedValueOnce({ stories: rest })
    await page.get('.story-page-again').trigger('click')
    await vi.waitFor(async () => (await flushPromises(), expect(page.find('.story-page').exists()).toBe(true)))
    expect(readPage).toHaveBeenCalledTimes(2)
  })

  it('says so when the app gave it no story', async () => {
    serve()
    history.replaceState(null, '', '/install/v1/webviews/story-page/?library=example')
    const page = mount(App, { props: { bridge: developmentBridge(), install: '/install/' } })
    await flushPromises()
    expect(page.text()).toBe('No story to show: the app gave none.')
  })
})
