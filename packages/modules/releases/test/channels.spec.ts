// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createLibraryLoader } from '@curlytail/core'
import { createClient } from '@curlytail/sdk/client'
import { copyFromTemplate, kitManifest } from '@curlytail/core/editing'
import { releasesClient } from '@curlytail/releases/client'
import { ADDRESS, card, extensionsWith, front, kit, quote, studioOverApp, studioWith, withoutQuote } from './fixtures/studio'

afterEach(() => vi.unstubAllGlobals())

// The studio's client and the releases client over it, every request answered by `studio`'s server.
function clientsOf(studio: ReturnType<typeof studioWith>, build?: string) {
  vi.stubGlobal('fetch', studio.asked)
  const client = createClient({ base: 'https://studio.example.com' })
  return { client, releases: releasesClient(client, { kit: () => kit, build: () => build }) }
}

async function libraryWithReleases(count: number, studio = studioWith()) {
  const { client, releases } = clientsOf(studio)
  await client.createLibrary('news')
  for (let at = 1; at <= count; at++) await releases.publish('news', { widgets: [card(`Release ${at}`)] })
  return { studio, client, releases }
}

const channelIndex = (studio: ReturnType<typeof studioWith>, file = 'index.json') => JSON.parse(studio.files.get(`published/news/${file}`)!)

describe('a release from the studio’s client', () => {
  it('names the library’s kept extensions, so an app loads the very copies it went out with', async () => {
    const kept = ['extensions/chart.4f2a91c0d3ab/']
    const studio = studioWith([extensionsWith({}, { news: kept })])
    vi.stubGlobal('fetch', studio.asked)
    const client = createClient({ base: 'https://studio.example.com' })
    const releases = releasesClient(client, { kit: () => kit, extensions: async () => kept })
    await client.createLibrary('news')
    const release = await releases.publish('news', { widgets: [card()] })
    expect(release.extensions).toEqual(kept)
    expect(JSON.parse(studio.files.get('published/news/versions/1/index.json')!).extensions).toEqual(kept)
  })
})

describe('a channel', () => {
  it('points at a release, and pointing back at an earlier one is a rollback, every deploy recorded', async () => {
    const { studio, releases } = await libraryWithReleases(3)
    await releases.deploy('news', 'live', 3)
    expect(channelIndex(studio)).toMatchObject({
      release: 3,
      widgets: [{ id: 'card', file: expect.stringMatching(/^versions\/3\/widgets\/card\./) }],
    })
    await releases.deploy('news', 'live', 2)
    expect(channelIndex(studio).release).toBe(2)
    const { channels, deployments } = await releases.releases('news')
    expect(channels).toEqual({ live: { release: 2, deployedAt: expect.any(String) } })
    expect(deployments.map(({ channel, release }) => `${channel} ${release}`)).toEqual(['live 2', 'live 3'])
    expect((await releases.onChannel('news', 'live')).widgets[0]?.root.children?.[0]?.props).toEqual({ text: 'Release 2' })
  })

  it('puts Preview in a file of its own, apart from Live', async () => {
    const { studio, releases } = await libraryWithReleases(2)
    await releases.deploy('news', 'live', 1)
    const { channels } = await releases.deploy('news', 'preview', 2)
    expect(channels).toMatchObject({ live: { release: 1 }, preview: { release: 2 } })
    expect(channelIndex(studio, 'index.preview.json').release).toBe(2)
    expect((await studio.send('GET', '/api/libraries/summary')).body.libraries[0].modules.releases).toMatchObject({
      channels: { live: { release: 1 }, preview: { release: 2 } },
    })
  })

  it('points the index at the release’s bundle, from which a loader reads a small library in one request', async () => {
    const { studio, releases } = await libraryWithReleases(1)
    await releases.deploy('news', 'live', 1)
    const index = channelIndex(studio)
    expect(index.bundle.file).toMatch(/^versions\/1\/library\.[a-z0-9]+\.json$/)
    expect(index.widgets[0]).not.toHaveProperty('definition')
    const asked: string[] = []
    const fetch = (address: string) => (asked.push(new URL(address).pathname), studio.fetchPublished(address))
    const loader = createLibraryLoader(kit, 'https://studio.example.com/published/news/index.json', { fetch })
    expect((await loader.load('card'))?.root.children?.[0]?.props).toEqual({ text: 'Release 1' })
    expect(asked).toEqual(['/published/news/index.json', `/published/news/${index.bundle.file}`])
  })

  it('gives the studio what’s on a channel from its bundle in one request, or from each widget’s file without it', async () => {
    const { studio, releases } = await libraryWithReleases(0)
    await releases.publish('news', { widgets: [card(), quote] })
    await releases.deploy('news', 'live', 1)
    const bundle = `/published/news/${channelIndex(studio).bundle.file}`
    const asked: string[] = []
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) => (asked.push(new URL(url).pathname), studio.asked(url, init)))
    const ids = async () => (await releases.onChannel('news', 'live')).widgets.map((widget) => widget.id)
    expect(await ids()).toEqual(['card', 'quote'])
    expect(asked.filter((path) => path.includes('/versions/'))).toEqual([bundle])
    studio.files.delete(bundle.slice(1))
    expect(await ids()).toEqual(['card', 'quote'])
  })

  it('points the index at the release’s layouts, which the loader reads from there', async () => {
    const { studio, client, releases } = await libraryWithReleases(0)
    await client.createLibrary('sport')
    await releases.publish('news', { widgets: [card()], layouts: [front] })
    await releases.deploy('news', 'live', 1)
    expect(channelIndex(studio).layouts).toMatch(/^versions\/1\/layouts\.[a-z0-9]+\.json$/)
    expect((await releases.onChannel('news', 'live')).layouts.map((layout) => layout.id)).toEqual(['front'])
    expect(await releases.onChannel('sport', 'live')).toEqual({ widgets: [], layouts: [], vars: {}, icons: {}, webviews: {} })
  })

  it('refuses a release there isn’t, or a channel, in a sentence', async () => {
    const { studio, releases } = await libraryWithReleases(1)
    await expect(releases.deploy('news', 'live', 4)).rejects.toThrow('No release 4 of news.')
    expect((await studio.send('POST', '/api/releases/news/channels/beta', { release: 1 })).body.error).toBe(
      'No channel "beta": there\'s live and preview.',
    )
    expect((await studio.send('POST', '/api/releases/news/channels/live', { release: 'one' })).body.error).toBe('The release is a number from 1 up.')
  })
})

describe('making a release live with the app installed now', () => {
  async function releasedOn(version: string, manifest: unknown) {
    const studio = studioOverApp()
    studio.site.install(version, { kit: manifest, label: '5.20.0' })
    await studio.named('news')
    const { releases } = clientsOf(studio)
    await releases.publish('news', { widgets: [card(), quote] })
    return { studio, releases }
  }

  it('goes as it was made, with nothing to say', async () => {
    const { releases } = await releasedOn('a1b2c3d4', kitManifest(kit))
    expect(await releases.deploy('news', 'live', 1)).not.toHaveProperty('note')
  })

  it('goes with another build that still draws it, saying so', async () => {
    const { studio, releases } = await releasedOn('a1b2c3d4', kitManifest(kit))
    studio.site.install('e5f6a7b8', { kit: kitManifest(kit), label: '5.21.0' })
    expect((await releases.deploy('news', 'live', 1)).note).toBe(
      `Release 1 was made for 5.20.0 (a1b2c3d); Production's app, at ${ADDRESS}, has 5.21.0 (e5f6a7b) installed, which draws it too.`,
    )
  })

  it('is refused by one that can’t draw it, saying what to do', async () => {
    const { studio, releases } = await releasedOn('a1b2c3d4', kitManifest(kit))
    studio.site.install('e5f6a7b8', { kit: withoutQuote, label: '5.19.0' })
    await expect(releases.deploy('news', 'live', 1)).rejects.toThrow(
      /^Release 1 was made for 5\.20\.0 \(a1b2c3d\); Production's app, at .*, has 5\.19\.0 \(e5f6a7b\) installed, which can't draw Pull quote: .*\. Install 5\.20\.0 \(a1b2c3d\) there, or publish again\.$/,
    )
  })
})

describe('putting a release back', () => {
  it('restores one into the drafts, its look and layouts too, while what’s live stays as it was', async () => {
    const { studio, client, releases } = await libraryWithReleases(0)
    await releases.publish('news', { widgets: [card('Then'), quote], layouts: [front], vars: { accent: '#0a7' } })
    await releases.deploy('news', 'live', 1)
    await client.saveDrafts('news', [card('Now')])
    const live = studio.files.get('published/news/index.json')
    expect((await releases.restore('news', 1)).widgets.map((widget) => widget.id)).toEqual(['card', 'quote'])
    expect(await client.drafts('news')).toEqual([expect.objectContaining({ id: 'card' }), expect.objectContaining({ id: 'quote' })])
    expect(await client.theme('news')).toEqual({ accent: '#0a7' })
    expect((await client.layouts('news'))?.map((layout) => (layout as { id: string }).id)).toEqual(['front'])
    expect(studio.files.get('published/news/index.json')).toBe(live)
    await client.saveDrafts('news', [card('Saved after, from the revision restore answered')])
  })

  it('undoes a restore, putting back the widgets, look, layouts and icons it replaced', async () => {
    const { client, releases } = await libraryWithReleases(0)
    await releases.publish('news', { widgets: [card('Then')], layouts: [front], vars: { accent: '#0a7' }, icons: { base: 'lucide' } })
    const later = { ...front, id: 'later', name: 'Later' }
    await client.saveDrafts('news', [card('Now')])
    await client.saveTheme('news', { accent: '#f60' })
    await client.saveLayouts('news', [later])
    await client.saveIcons('news', { base: 'tabler' })
    const { undo } = await releases.restore('news', 1)
    expect(await client.icons('news')).toEqual({ base: 'lucide' })
    await undo()
    expect(await client.drafts('news')).toEqual([card('Now')])
    expect(await client.theme('news')).toEqual({ accent: '#f60' })
    expect(await client.layouts('news')).toEqual([later])
    expect(await client.icons('news')).toEqual({ base: 'tabler' })
  })

  it('keeps the drafts a restore replaced in History, even saved a moment before it', async () => {
    const { client, releases } = await libraryWithReleases(0)
    await releases.publish('news', { widgets: [card('Then')] })
    await client.saveDrafts('news', [card('Now')])
    await releases.restore('news', 1)
    const [restored, replaced] = await client.history('news')
    expect((await client.snapshot('news', restored!.id)).drafts).toEqual([card('Then')])
    expect((await client.snapshot('news', replaced!.id)).drafts).toEqual([card('Now')])
  })

  it('lists a widget’s versions, the live one marked, and rolls one back into its place in the drafts', async () => {
    const { client, releases } = await libraryWithReleases(0)
    await releases.publish('news', { widgets: [card('One'), quote] })
    await releases.publish('news', { widgets: [card('One'), quote] })
    await releases.publish('news', { widgets: [card('Two'), quote] })
    await releases.deploy('news', 'live', 2)
    expect(await releases.versions('news', 'card')).toEqual([
      { version: 2, release: 3, publishedAt: expect.any(String) },
      { version: 1, release: 1, publishedAt: expect.any(String), live: true },
    ])
    expect((await releases.version('news', 'card', 1)).root.children?.[0]?.props).toEqual({ text: 'One' })
    await client.saveDrafts('news', [quote, card('Edited')])
    const rolled = await releases.rollback('news', 'card', 1)
    expect(rolled.map((widget) => widget.id)).toEqual(['quote', 'card'])
    expect((await client.drafts('news'))[1]).toMatchObject({ root: { children: [{ props: { text: 'One' } }] } })
    await expect(releases.rollback('news', 'card', 9)).rejects.toThrow('No version 9 of card.')
  })

  it('refuses to roll back or restore over drafts saved while it read them, rather than lose that save', async () => {
    const { studio, releases } = await libraryWithReleases(0)
    await releases.publish('news', { widgets: [card('One')] })
    // Someone saves the drafts the moment they're read: as a save landing between a rollback's read and its write.
    const read = studio.files.get.bind(studio.files)
    const revisions = 'libraries/news/revisions.json'
    studio.files.get = (key: string) => {
      if (key === 'libraries/news/drafts.json') {
        const { drafts = 0 } = JSON.parse(read(revisions) ?? '{}') as { drafts?: number }
        studio.files.set(revisions, JSON.stringify({ drafts: drafts + 1, theme: 0, layouts: 0 }))
      }
      return read(key)
    }
    await expect(releases.rollback('news', 'card', 1)).rejects.toThrow("Someone changed this library's")
    await expect(releases.restore('news', 1)).rejects.toThrow("Someone changed this library's")
  })

  it('publishes nothing of the template a copy came from, and keeps it a copy when its version or its release is put back', async () => {
    const { client, releases } = await libraryWithReleases(0)
    const copy = copyFromTemplate(card('One'))
    await releases.publish('news', { widgets: [copy] })
    expect(await releases.version('news', 'card', 1)).not.toHaveProperty('template')
    await client.saveDrafts('news', [{ ...copy, name: 'Edited' }])
    await releases.rollback('news', 'card', 1)
    expect(await client.drafts('news')).toEqual([copy])
    await client.saveDrafts('news', [{ ...copy, name: 'Edited' }])
    await releases.restore('news', 1)
    expect(await client.drafts('news')).toEqual([copy])
  })
})
