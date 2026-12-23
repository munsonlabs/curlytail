// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { ADDRESS, card, extensionsWith, front, kit, quote, studioOverApp, studioWith, withoutQuote } from './fixtures/studio'
import { createLibraryLoader } from '@curlytail/core'
import { kitManifest } from '@curlytail/core/editing'

describe('publishing a release', () => {
  it('is a publisher’s to do, and to make live: an editor is refused in a sentence', async () => {
    const { send, publish, actAs } = studioWith()
    await send('POST', '/api/libraries', { id: 'news' })
    await send('PUT', '/api/libraries/news/access', { access: { everyone: true, shares: [] } })
    actAs('editor')
    expect(await publish('news', [card()])).toEqual({ status: 403, body: { error: 'Only a publisher can do this: you’re an editor of news.' } })
    actAs('publisher')
    expect((await publish('news', [card()])).status).toBe(201)
    actAs('editor')
    expect((await send('POST', '/api/releases/news/channels/live', { release: 1 })).status).toBe(403)
    expect((await send('GET', '/api/releases/news')).status).toBe(200)
  })

  it('writes the next release’s files once, its index last, and records it, with no builds module recording no build', async () => {
    const { files, send, publish } = studioWith()
    await send('POST', '/api/libraries', { id: 'news' })
    const first = await publish('news', [card()], { note: ' First ' })
    expect(first.status).toBe(201)
    expect(first.body.release).toEqual({
      number: 1,
      publishedAt: '2026-12-01T09:00:00.000Z',
      note: 'First',
      widgets: [{ id: 'card', hash: expect.any(String) }],
      look: { theme: expect.any(String), icons: expect.any(String), layouts: expect.any(String), extensions: expect.any(String) },
    })
    const index = JSON.parse(files.get('published/news/versions/1/index.json')!)
    expect(index).not.toHaveProperty('build')
    expect(files.has(`published/news/versions/1/${index.widgets[0].file}`)).toBe(true)
    expect((await publish('news', [card('Hi again')])).body.release.number).toBe(2)
    const written = new Map(files)
    expect((await publish('news', [card()])).body.release.number).toBe(3)
    for (const [key, text] of written) if (key.startsWith('published/news/versions/')) expect(files.get(key), key).toBe(text)
  })

  it('writes the layouts beside the widgets, each saying the features it uses, in a file the index names', async () => {
    const { files, send, publish } = studioWith()
    await send('POST', '/api/libraries', { id: 'news' })
    const { release } = (await publish('news', [card()], { layouts: [front] })).body
    expect(release.layouts).toEqual(['front'])
    const index = JSON.parse(files.get('published/news/versions/1/index.json')!)
    expect(index.layouts).toMatch(/^layouts\.[a-z0-9]+\.json$/)
    expect(JSON.parse(files.get(`published/news/versions/1/${index.layouts}`)!)).toEqual([expect.objectContaining({ id: 'front' })])
  })

  it('writes the bundle beside the widgets, refusing one that doesn’t carry each widget as its own file has it', async () => {
    const { files, send, publishing } = studioWith()
    await send('POST', '/api/libraries', { id: 'news' })
    const sent = publishing([card()])
    const { index, files: sentFiles } = sent.publication
    const otherwise = { ...sentFiles, [index.bundle!.file]: JSON.stringify({ [index.widgets[0]!.file]: card('Not what was checked') }) }
    expect((await send('POST', '/api/releases/news', { ...sent, publication: { index, files: otherwise } })).body.error).toBe(
      'The index’s bundle has to be in the publication, { file, bytes }, with each widget as its own file has it.',
    )
    expect((await send('POST', '/api/releases/news', sent)).status).toBe(201)
    expect(files.get(`published/news/versions/1/${index.bundle!.file}`)).toBe(sentFiles[index.bundle!.file])
  })

  it('is a library a loader reads from its folder, its layouts too, once asked', async () => {
    const { send, publish, fetchPublished } = studioWith()
    await send('POST', '/api/libraries', { id: 'news' })
    await publish('news', [card('Read back')], { layouts: [front] })
    const loader = createLibraryLoader(kit, 'https://studio.example.com/published/news/versions/1/index.json', { fetch: fetchPublished })
    expect((await loader.load('card'))?.root.children?.[0]?.props).toEqual({ text: 'Read back' })
    expect((await loader.loadLayouts()).map((layout) => layout.id)).toEqual(['front'])
  })

  it('gives two releases with the same theme the same theme hash, whatever order its tokens are in', async () => {
    const { send, publish } = studioWith()
    await send('POST', '/api/libraries', { id: 'news' })
    const one = (await publish('news', [card()], { vars: { accent: '#0a7', radius: '4px' } })).body.release
    const two = (await publish('news', [card('Other')], { vars: { radius: '4px', accent: '#0a7' } })).body.release
    const three = (await publish('news', [card('Other')], { vars: { accent: '#f00' } })).body.release
    expect(two.look.theme).toBe(one.look.theme)
    expect(three.look.theme).not.toBe(one.look.theme)
  })

  it('gives a release with an empty icon set, or blank words in it, the icons hash of one with none', async () => {
    const { send, publishing } = studioWith()
    await send('POST', '/api/libraries', { id: 'news' })
    const withIcons = async (icons?: object) => {
      const sent = publishing([card()])
      const index = { ...sent.publication.index, ...(icons && { icons }) }
      return (await send('POST', '/api/releases/news', { ...sent, publication: { ...sent.publication, index } })).body.release.look.icons
    }
    const none = await withIcons()
    expect(await withIcons({})).toBe(none)
    expect(await withIcons({ map: { save: ' ' } })).toBe(none)
    expect(await withIcons({ map: { save: 'i-lucide-bookmark' } })).not.toBe(none)
  })

  it('lists releases newest first, each widget’s version and what changed from the one before', async () => {
    const { send, publish } = studioWith()
    await send('POST', '/api/libraries', { id: 'news' })
    await publish('news', [card()])
    await publish('news', [card('Changed'), quote], { vars: { accent: '#0a7' } })
    await publish('news', [card()], { layouts: [front] })
    const { releases } = (await send('GET', '/api/releases/news')).body
    expect(releases.map((release: { number: number }) => release.number)).toEqual([3, 2, 1])
    expect(releases[2]).not.toHaveProperty('changes')
    expect(releases[1].changes).toEqual({
      added: [{ id: 'quote', version: 1 }],
      changed: [{ id: 'card', version: 2 }],
      removed: [],
      parts: ['theme'],
    })
    expect(releases[0].widgets).toEqual([{ id: 'card', version: 1 }])
    expect(releases[0].changes).toEqual({ added: [], changed: [{ id: 'card', version: 1 }], removed: [{ id: 'quote' }], parts: ['layouts', 'theme'] })
  })

  it('refuses a publication with a path climbing out of its release’s folder, or what isn’t one, in a sentence', async () => {
    const { send, publishing } = studioWith()
    await send('POST', '/api/libraries', { id: 'news' })
    const sent = publishing([card()])
    const refused = async (body: unknown) => (await send('POST', '/api/releases/news', body)).body.error
    expect(await refused({ ...sent, publication: { ...sent.publication, files: { ...sent.publication.files, '../index.json': '{}' } } })).toBe(
      "../index.json isn't a file a publication has: its index, widgets/<id>.<hash>.json for each widget, and library.<hash>.json.",
    )
    expect(await refused({ ...sent, publication: { ...sent.publication, files: { 'widgets/../../x.abc.json': '{}' } } })).toMatch(
      /isn't a file a publication has/,
    )
    expect(await refused({ ...sent, publication: { ...sent.publication, files: {} } })).toMatch(/^The index names widgets\/card\./)
    expect(await refused({})).toBe('Send the publication to release: { index, files }.')
    expect(await refused({ ...sent, note: 3 })).toBe('A release’s note is text.')
    expect((await send('POST', '/api/releases/sport', sent)).status).toBe(404)
    expect((await send('POST', '/api/releases/news.player', sent)).status).toBe(404)
  })

  it('refuses layouts, the library’s or a webview’s, that aren’t each a layout’s shape, in a sentence', async () => {
    const { send, publishing } = studioWith()
    await send('POST', '/api/libraries', { id: 'news' })
    const sent = publishing([card()])
    const refused = async (body: unknown) => (await send('POST', '/api/releases/news', body)).body.error
    const player = (layouts: unknown) => ({ webviews: { player: { publication: sent.publication, layouts } } })
    expect(await refused({ ...sent, layouts: [null] })).toBe('Send the layouts as a list, each with its id.')
    expect(await refused({ ...sent, layouts: [{ id: 'front', sections: 5 }] })).toBe('The front layout: Sections must be a list.')
    expect(await refused({ ...sent, ...player('x') })).toBe('The player webview: Send the layouts as a list, each with its id.')
    expect(await refused({ ...sent, ...player([null]) })).toBe('The player webview: Send the layouts as a list, each with its id.')
  })

  it('is stopped by an extension that’s still a dev link', async () => {
    const { send, publish } = studioWith([extensionsWith({ news: 'chart' })])
    await send('POST', '/api/libraries', { id: 'news' })
    await send('POST', '/api/libraries', { id: 'sport' })
    expect(await publish('news', [card()])).toEqual({
      status: 409,
      body: { error: 'chart is a dev link: add its build’s zip in its place before publishing.' },
    })
    expect((await publish('sport', [card()])).status).toBe(201)
  })

  it('names only the library’s kept extensions, refusing a dev server’s or another site’s', async () => {
    const { send, publishing } = studioWith([extensionsWith({}, { news: ['extensions/chart.4f2a91c0/'] })])
    await send('POST', '/api/libraries', { id: 'news' })
    const sent = publishing([card()])
    const naming = (extensions: unknown) =>
      send('POST', '/api/releases/news', { ...sent, publication: { ...sent.publication, index: { ...sent.publication.index, extensions } } })
    expect((await naming(['http://localhost:5173/'])).body.error).toBe(
      "http://localhost:5173/ isn't one of news's kept extensions: a release names only those, extensions/<id>/.",
    )
    expect((await naming(['https://elsewhere.example.com/chart/'])).status).toBe(400)
    expect((await naming('extensions/chart.4f2a91c0/')).body.error).toBe('The index’s extensions are a list of the folders they’re kept in.')
    expect((await naming(['extensions/chart.4f2a91c0/'])).status).toBe(201)
  })
})

describe('a release, checked against the app it’s for', () => {
  it('refuses a block the installed build lacks, in a sentence naming it', async () => {
    const { named, site, publish } = studioOverApp()
    site.install('a1b2c3d4e5', { kit: withoutQuote, label: '5.20.0' })
    await named('news')
    const refused = await publish('news', [card(), quote])
    expect(refused.status).toBe(409)
    expect(refused.body.error).toMatch(/^The app in build 5\.20\.0 \(a1b2c3d\) can't draw Pull quote: .*Quote/)
  })

  it('records the build it went out with, in the release and its index', async () => {
    const { files, named, site, publish } = studioOverApp()
    site.install('a1b2c3d4e5', { kit: kitManifest(kit), label: '5.20.0' })
    await named('news')
    const { release } = (await publish('news', [card(), quote])).body
    expect(release).toMatchObject({ build: 'a1b2c3d4e5', buildLabel: '5.20.0' })
    expect(JSON.parse(files.get('published/news/versions/1/index.json')!)).toMatchObject({ build: 'a1b2c3d4e5', buildLabel: '5.20.0' })
  })

  it('refuses a page opened with another build than the one installed, and a library naming no app', async () => {
    const { send, named, site, publish } = studioOverApp()
    site.install('b2', { kit: kitManifest(kit) })
    await named('news')
    expect((await publish('news', [card()], { build: 'a1' })).body.error).toBe(
      `Production's app, at ${ADDRESS}, has b2 installed, not the a1 this page opened with: reload to publish with it.`,
    )
    expect((await publish('news', [card()], { build: 'b2' })).status).toBe(201)
    await send('POST', '/api/libraries', { id: 'sport' })
    expect((await publish('sport', [card()])).body.error).toBe('sport names no app: say where its app is installed, on its Settings.')
  })
})
