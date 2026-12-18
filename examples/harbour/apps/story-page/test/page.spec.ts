import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createPublication } from '@curlytail/core/editing'
import { developmentBridge } from 'harbour-bridge'
import { harbourKit, samples } from 'harbour-kit'
import { storyPageWidgets } from 'harbour-kit/story-page'
import App from '../src/App.vue'

const STUDIO = 'https://studio.example.com'

// The install beside the page naming its studio, and the story page as it's live there for `herald`.
function serve() {
  const { index, files } = createPublication(harbourKit, storyPageWidgets)
  const live: Record<string, string> = { ...files, 'index.story-page.json': JSON.stringify(index) }
  vi.stubGlobal('fetch', async (url: URL | string) => {
    const address = new URL(url, location.href)
    if (address.pathname === '/install/app.json') return Response.json({ version: 'v1', studio: STUDIO })
    if (address.origin !== STUDIO) return new Response('<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    const text = live[address.pathname.replace('/published/herald/', '')]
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
  it('draws the story its address names with the parts live for the bridge’s publication', async () => {
    serve()
    const page = await shown('?story=lighthouse-view')
    expect(page.get('[data-widget="story-page-header"] [data-node-id="headline"]').text()).toBe(
      'The lighthouse is worth more than the flats they want to build beside it',
    )
    expect(page.get('[data-widget="story-page-header"] [data-node-id="byline"]').text()).toBe('Mara Quill')
    expect(page.find('[data-widget="story-page-body"] [data-node-id="standfirst"]').exists()).toBe(true)
  })

  it('saves the story through the app’s bridge', async () => {
    serve()
    const bridge = developmentBridge({ stories: samples })
    const page = await shown('?story=night-ferry', bridge)
    await page.get('[data-node-id="save"]').trigger('click')
    expect([...bridge.saved]).toEqual(['night-ferry'])
  })

  it('says so when the app gave it no story', async () => {
    serve()
    history.replaceState(null, '', '/install/v1/webviews/story-page/')
    const page = mount(App, { props: { bridge: developmentBridge(), install: '/install/' } })
    await flushPromises()
    expect(page.text()).toBe('No story to show: the app gave none.')
  })
})
