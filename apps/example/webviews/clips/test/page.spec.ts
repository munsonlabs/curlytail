import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createPublication } from '@curlytail/core/editing'
import { developmentBridge } from 'example-bridge'
import { samples } from 'example-kit'
import { clipsWidgets } from 'example-kit/clips'
import example from 'example-kit/studio'
import App from '../src/App.vue'

const STUDIO = 'https://studio.example.com'

// The install beside the page naming its studio, and the clips as they're live there for `example`.
function serve() {
  const { index, files } = createPublication(example.webviews!.find((webview) => webview.id === 'clips')!.kit, clipsWidgets)
  const live: Record<string, string> = { ...files, 'index.clips.json': JSON.stringify(index) }
  vi.stubGlobal('fetch', async (url: URL | string) => {
    const address = new URL(url, location.href)
    if (address.pathname === '/install/app.json') return Response.json({ version: 'v1', studio: STUDIO })
    if (address.origin !== STUDIO) return new Response('<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    const text = live[address.pathname.replace('/published/example/', '')]
    return new Response(text ?? '{}', { status: text === undefined ? 404 : 200 })
  })
}

async function shown(search = '?library=example', bridge = developmentBridge({ stories: samples })) {
  history.replaceState(null, '', `/install/v1/webviews/clips/${search}`)
  const page = mount(App, { props: { bridge, install: '/install/' }, attachTo: document.body })
  await vi.waitFor(async () => (await flushPromises(), expect(page.find('.clips').exists()).toBe(true)))
  await flushPromises()
  return page
}

const inClip = (id: string, selector: string) => `[data-clip="${id}"] ${selector}`

afterEach(() => vi.unstubAllGlobals())

describe('the clips page', () => {
  it('draws a clip for each video in the feed, its rail, info and extras over it from the parts live for its library', async () => {
    serve()
    const page = await shown()
    expect(page.findAll('.clip').map((clip) => clip.attributes('data-clip'))).toEqual([
      'tide-clip',
      'lighthouse-film',
      'clip-1',
      'clip-2',
      'clip-3',
      'bridge-clip',
    ])
    expect(page.get(inClip('clip-2', '[data-widget="clip-info"] [data-node-id="caption"]')).text()).toBe('Fireworks over the bay')
    expect(page.get(inClip('clip-2', '[data-widget="clip-rail"] [data-node-id="like"]')).text()).toBe('210.5K')
    expect(page.get(inClip('tide-clip', '[data-widget="clip-extra"] [data-node-id="section"]')).text()).toBe('Video')
    expect(page.find(inClip('clip-2', '[data-widget="clip-extra"] [data-node-id="section"]')).exists()).toBe(false)
    expect(page.get(inClip('clip-2', '.clip-video')).attributes('poster')).toBe('https://picsum.photos/seed/fireworks/800/600')
    page.unmount()
  })

  it('plays every clip without sound till the reader turns it on, on any clip', async () => {
    serve()
    const page = await shown()
    const muted = () => page.findAll<HTMLVideoElement>('.clip-video').map((video) => video.element.muted)
    expect(muted().every(Boolean)).toBe(true)
    await page.get(inClip('clip-3', '[data-node-id="mute"]')).trigger('click')
    expect(muted().some(Boolean)).toBe(false)
    page.unmount()
  })

  it('saves a clip through the app’s bridge', async () => {
    serve()
    const bridge = developmentBridge({ stories: samples })
    const page = await shown('?library=example', bridge)
    await page.get(inClip('tide-clip', '[data-node-id="save"]')).trigger('click')
    expect([...bridge.saved]).toEqual(['tide-clip'])
    page.unmount()
  })

  it('says so when the app gave it no clips', async () => {
    serve()
    history.replaceState(null, '', '/install/v1/webviews/clips/?library=example')
    const page = mount(App, { props: { bridge: developmentBridge(), install: '/install/' } })
    await vi.waitFor(async () => (await flushPromises(), expect(page.text()).toBe('No clips to show: the app gave none.')))
  })
})
