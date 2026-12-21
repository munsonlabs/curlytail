// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { kitManifest } from '@curlytail/core/editing'
import { ADDRESS, card, kit, quote, studioOverApp, studioWith, withoutQuote } from './fixtures/studio'

// A library on the site's app with a release on each channel: Live has the pull quote, Preview only the card.
async function released() {
  const studio = studioOverApp()
  studio.site.install('a1b2c3d4e5', { kit: kitManifest(kit), label: '5.20.0' })
  await studio.named('news')
  await studio.publish('news', [card(), quote])
  await studio.publish('news', [card()])
  await studio.send('POST', '/api/releases/news/channels/live', { release: 1 })
  await studio.send('POST', '/api/releases/news/channels/preview', { release: 2 })
  await studio.send('POST', '/api/libraries', { id: 'sport' })
  return studio
}

const check = (studio: { send: (method: string, path: string, body?: unknown) => Promise<{ status: number; body: any }> }, body: unknown) =>
  studio.send('POST', '/api/releases/installs/check', body)

describe('an install, checked before it goes out', () => {
  it('names each library and release a build would stop drawing, and what it can’t draw', async () => {
    const studio = await released()
    const { status, body } = await check(studio, { address: `${ADDRESS}/`, version: 'f6e5d4c3b2', label: '5.21.0', kit: withoutQuote })
    expect(status).toBe(200)
    expect(body.checked.map(({ library, channel, release }: any) => `${library} ${channel} ${release}`)).toEqual(['news live 1', 'news preview 2'])
    expect(body.problems).toEqual([
      {
        library: 'news',
        channel: 'live',
        release: 1,
        problem: expect.stringMatching(/^news's live release 1: The app in build 5\.21\.0 \(f6e5d4c\) can't draw Pull quote: .*Quote/),
      },
    ])
    expect(body.unread).toEqual([])
  })

  it('checks every library running the app wherever it’s installed, by its id, and passes a build that draws them', async () => {
    const studio = await released()
    expect((await check(studio, { app: 'stories', version: 'f6', kit: withoutQuote })).body.problems.map((found: any) => found.library)).toEqual([
      'news',
    ])
    expect((await check(studio, { app: 'stories', version: 'f6', kit: kitManifest(kit) })).body).toMatchObject({ checked: [{}, {}], problems: [] })
    expect((await check(studio, { app: 'weather', version: 'f6', kit: withoutQuote })).body).toEqual({ checked: [], problems: [], unread: [] })
  })

  it('says what it needs to be sent, and that a studio without builds has nothing to check against', async () => {
    const studio = await released()
    expect((await check(studio, { version: 'f6', kit: withoutQuote })).body.error).toMatch(/^Say which libraries/)
    expect((await check(studio, { address: ADDRESS, version: 'f6' })).status).toBe(400)
    expect((await check(studioWith(), { address: ADDRESS, version: 'f6', kit: withoutQuote })).status).toBe(404)
  })
})

describe('an install, checked where libraries are shared', () => {
  // News and weather each run the app, with the pull quote live; only news is shared with kit.
  async function twoReleased() {
    const studio = await released()
    await studio.named('weather')
    await studio.publish('weather', [card(), quote])
    await studio.send('POST', '/api/releases/weather/channels/live', { release: 1 })
    const shares = [
      { who: 'ed@example.com', role: 'publisher' },
      { who: 'kit@example.com', role: 'viewer' },
    ]
    await studio.send('PUT', '/api/libraries/news/access', { access: { shares } })
    const troubled = async () =>
      (await check(studio, { app: 'stories', version: 'f6', kit: withoutQuote })).body.problems.map((found: { library: string }) => found.library)
    return { ...studio, troubled }
  }

  it('reports only on the libraries the person may see', async () => {
    const { actAs, troubled } = await twoReleased()
    actAs('viewer', { email: 'kit@example.com' })
    expect(await troubled()).toEqual(['news'])
  })

  it('reports on every library for an admin, and for anyone where no role is set', async () => {
    const { actAs, troubled } = await twoReleased()
    actAs('viewer', { email: 'ada@example.com', admin: true })
    expect(await troubled()).toEqual(['news', 'weather'])
    actAs()
    expect(await troubled()).toEqual(['news', 'weather'])
  })
})

describe('what the builds out there can draw', () => {
  it('answers what the build installed at each of a library’s apps can draw, named with its version', async () => {
    const studio = studioOverApp()
    studio.site.install('a1b2c3d4e5', { kit: withoutQuote, label: '5.20.0' })
    await studio.named('news')
    const { status, body } = await studio.send('GET', '/api/releases/news/builds')
    expect(status).toBe(200)
    expect(body.builds).toEqual([{ name: 'Production 5.20.0 (a1b2c3d)', manifest: withoutQuote }])
  })

  it('leaves out an app with nothing readable installed, and answers none for a library naming no app', async () => {
    const studio = studioOverApp()
    await studio.named('news')
    await studio.send('POST', '/api/libraries', { id: 'sport' })
    expect((await studio.send('GET', '/api/releases/news/builds')).body).toEqual({ builds: [] })
    expect((await studio.send('GET', '/api/releases/sport/builds')).body).toEqual({ builds: [] })
  })
})
