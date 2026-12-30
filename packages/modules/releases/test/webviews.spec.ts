// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createClient } from '@curlytail/sdk/client'
import { kitManifest } from '@curlytail/core/editing'
import { createChannelLoader, webviewPageAt } from '@curlytail/releases/channels'
import { releasesClient } from '@curlytail/releases/client'
import { card, kit, quote, studioOverApp, studioWith, withoutQuote } from './fixtures/studio'

afterEach(() => vi.unstubAllGlobals())

function clientsOver(studio: ReturnType<typeof studioWith>) {
  vi.stubGlobal('fetch', studio.asked)
  const client = createClient({ base: 'https://studio.example.com' })
  return { client, releases: releasesClient(client, { kit: () => kit }) }
}

describe('a library’s webviews, released with it', () => {
  it('are written beside its release, each on a channel in an index of its own, read by the webview’s page', async () => {
    const studio = studioWith()
    const { client, releases } = clientsOver(studio)
    await client.createLibrary('news')
    const release = await releases.publish('news', { widgets: [card()], webviews: { player: { kit, widgets: [quote], vars: { accent: 'teal' } } } })
    expect(release.webviews).toEqual(['player'])
    expect(JSON.parse(studio.files.get('published/news/versions/1/webviews/player/index.json')!).widgets[0].id).toBe('quote')

    await releases.deploy('news', 'preview', 1)
    const player = JSON.parse(studio.files.get('published/news/index.player.preview.json')!)
    expect(player).toMatchObject({
      release: 1,
      vars: { accent: 'teal' },
      widgets: [{ id: 'quote', file: expect.stringMatching(/^versions\/1\/webviews\/player\/widgets\//) }],
      bundle: { file: expect.stringMatching(/^versions\/1\/webviews\/player\/library\./) },
    })
    expect((await releases.onChannel('news', 'preview')).webviews.player?.map((widget) => widget.id)).toEqual(['quote'])
    const page = createChannelLoader(kit, { library: 'news', channel: 'preview', webview: 'player', base: 'https://studio.example.com' })
    expect((await page.load('quote'))?.name).toBe('Pull quote')

    await releases.publish('news', { widgets: [card('Again')] })
    await releases.deploy('news', 'preview', 2)
    expect(studio.files.has('published/news/index.player.preview.json')).toBe(false)
  })

  it('draw in their library’s look under their own, as their drafts do, the library’s changes going out with the next release', async () => {
    const studio = studioWith()
    const { client, releases } = clientsOver(studio)
    await client.createLibrary('news')
    const player = { kit, widgets: [quote], vars: { accent: 'teal' } }
    const playerLive = async (release: number) => {
      await releases.deploy('news', 'live', release)
      return JSON.parse(studio.files.get('published/news/index.player.json')!).vars
    }

    await releases.publish('news', { widgets: [card()], vars: { accent: 'crimson', paper: 'ivory' }, webviews: { player } })
    expect(await playerLive(1)).toEqual({ accent: 'teal', paper: 'ivory' })

    await releases.publish('news', { widgets: [card()], vars: { accent: 'crimson', paper: 'slate' }, webviews: { player } })
    expect(await playerLive(2)).toEqual({ accent: 'teal', paper: 'slate' })
  })

  it('are checked against what the build installed can draw on each webview’s page, refused in a sentence naming it', async () => {
    const studio = studioOverApp()
    studio.site.install('a1b2c3d4e5', { kit: kitManifest(kit), webviews: { player: withoutQuote }, label: '5.20.0' })
    await studio.named('news')
    const { releases } = clientsOver(studio)
    await expect(releases.publish('news', { widgets: [card()], webviews: { player: { kit, widgets: [quote] } } })).rejects.toThrow(
      /^The player webview in build 5\.20\.0 \(a1b2c3d\) can't draw Pull quote: .*Quote/,
    )
    expect((await releases.publish('news', { widgets: [quote], webviews: { player: { kit, widgets: [card()] } } })).number).toBe(1)
  })
})

describe('where an app opens a webview’s page', () => {
  const app = { webviews: { player: 'v1/webviews/player/' } }

  it('is the page its install lists, from the install’s address, asking for the library and what else the page reads', () => {
    const options = { install: 'front/curlytail/', library: 'news', href: 'https://news.example.com/front.html', app }
    expect(webviewPageAt('player', { ...options, params: { episode: 'tides' } })).toBe(
      'https://news.example.com/front/curlytail/v1/webviews/player/?library=news&episode=tides',
    )
    expect(webviewPageAt('player', { ...options, preview: true })).toBe(
      'https://news.example.com/front/curlytail/v1/webviews/player/?library=news&channel=preview',
    )
  })

  it('is nowhere when the install lists no page for it', () => {
    expect(webviewPageAt('story-page', { install: 'curlytail/', library: 'news', href: 'https://news.example.com/', app })).toBeUndefined()
    expect(webviewPageAt('player', { install: 'curlytail/', library: 'news', href: 'https://news.example.com/', app: undefined })).toBeUndefined()
  })
})
