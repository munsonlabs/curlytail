// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { zipExtension } from '@curlytail/core/extensions'
import extensions from '@curlytail/extensions/server'
import { createHandler } from '@curlytail/server'
import { bundle, publication, studioWith } from './fixtures'

const CHART = { 'chart.js': 'export default { blocks: [] }', 'chart.css': '.chart{color:red}' }
const CHART_MANIFEST = { entry: 'chart.js', styles: ['chart.css'] }
const SIGNED_IN = { 'x-signed-in': 'sam@example.com' }

async function aLibrary(studio = studioWith(), id = 'news') {
  await studio.send('POST', '/api/libraries', { id })
  return studio
}

describe('a library’s extensions on the server', () => {
  it('keeps a copy of a build’s files, named for what’s in it, and publishes it beside the library for good', async () => {
    const studio = await aLibrary()
    expect((await studio.send('GET', '/api/extensions/news')).body.extensions).toEqual([])
    const [kept] = (await studio.send('POST', '/api/extensions/news', { name: 'Chart Blocks.zip', ...bundle(CHART, CHART_MANIFEST) }, SIGNED_IN)).body
      .extensions
    expect(kept).toMatchObject({ name: 'chart-blocks', entry: 'chart.js', styles: ['chart.css'], files: 2, size: 46, addedBy: 'sam@example.com' })
    expect(kept.id).toMatch(/^chart-blocks\.[0-9a-f]{12}$/)

    const served = await studio.send('GET', `/published/news/extensions/${kept.id}/chart.js`, undefined, { origin: 'https://app.example.com' })
    expect([served.status, served.headers.get('content-type'), served.headers.get('cache-control')]).toEqual([
      200,
      'text/javascript',
      'public, max-age=31536000, immutable',
    ])
    expect(served.headers.get('access-control-allow-origin')).toBe('*')
    expect((await studio.send('GET', `/published/news/extensions/${kept.id}/chart.css`)).body).toBe('.chart{color:red}')
    expect((await studio.send('GET', `/published/news/extensions/${kept.id}/extension.json`)).body).toMatchObject(CHART_MANIFEST)
    expect((await studio.send('GET', `/published/news/extensions/${kept.id}/README.md`)).status).toBe(404)

    // The same build again is the same copy; another called the same takes its place, the old copy gone with nothing naming it.
    const again = (await studio.send('POST', '/api/extensions/news', { name: 'chart-blocks', ...bundle(CHART, CHART_MANIFEST) })).body.extensions
    expect(again.map((entry: { id: string }) => entry.id)).toEqual([kept.id])
    const next = (
      await studio.send('POST', '/api/extensions/news', { name: 'chart-blocks', ...bundle({ ...CHART, 'chart.css': '' }, CHART_MANIFEST) })
    ).body.extensions
    expect(next.map((entry: { name: string }) => entry.name)).toEqual(['chart-blocks'])
    expect(next[0].id).not.toBe(kept.id)
    expect((await studio.send('GET', `/published/news/extensions/${kept.id}/chart.js`)).status).toBe(404)
  })

  it('checks what it’s sent again with bundleProblem, as anything can send it', async () => {
    const studio = await aLibrary()
    for (const bad of [
      {},
      { files: 'chart.js' },
      bundle({ 'README.md': 'no module' }, { entry: 'README.md', styles: [] }),
      bundle({ 'chart.js': '' }, { entry: 'gone.js', styles: [] }),
      bundle({ '../chart.js': '' }),
      bundle({ 'serve.php': '', 'chart.js': '' }),
    ]) {
      const refused = await studio.send('POST', '/api/extensions/news', bad)
      expect([refused.status, typeof refused.body.error], JSON.stringify(bad).slice(0, 60)).toEqual([400, 'string'])
    }
    expect((await studio.send('GET', '/api/extensions/news.player')).status).toBe(404)
  })

  it('keeps what a copy’s blocks are, as a page found them, and a release is checked with them', async () => {
    const studio = await aLibrary()
    const [kept] = (await studio.send('POST', '/api/extensions/news', { name: 'chart', ...bundle(CHART, CHART_MANIFEST) })).body.extensions
    const blocks = { AcmeChart: { type: 'AcmeChart', props: {} } }
    expect((await studio.send('PUT', `/api/extensions/news/${kept.id}/blocks`, { blocks })).body.extensions[0].blocks).toEqual(blocks)
    expect((await studio.send('PUT', `/api/extensions/news/${kept.id}/blocks`, { blocks: [] })).status).toBe(400)
    expect((await studio.send('PUT', '/api/extensions/news/gone.0123456789ab/blocks', { blocks })).status).toBe(404)
  })

  it('fetches a zip’s address for the page to unzip, never from a private host, nor one that isn’t an extension’s', async () => {
    const zip = zipExtension({ 'chart.js': 'export default {}' })
    const studio = await aLibrary(studioWith({ zips: { 'https://blocks.example.com/chart.zip': zip } }))
    const fetched = await studio.asked('/api/extensions/news/fetch', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url: 'https://blocks.example.com/chart.zip' }),
    })
    expect(new Uint8Array(await fetched.arrayBuffer())).toEqual(zip)
    expect((await studio.send('POST', '/api/extensions/news/fetch', { url: 'https://blocks.example.com/gone.zip' })).body.error).toBe(
      'https://blocks.example.com/gone.zip answered 404.',
    )
    expect(studio.fetched).toEqual(['https://blocks.example.com/chart.zip', 'https://blocks.example.com/gone.zip'])

    // The module's own fetching, as a studio out on the internet has it.
    const outside = await aLibrary(studioWith(), 'sport')
    for (const [url, why] of [
      ['http://blocks.example.com/x.zip', 'An extension’s address is https://'],
      ['http://127.0.0.1/x.zip', 'http://127.0.0.1/x.zip is on a private network'],
      ['https://2130706433/x.zip', 'https://127.0.0.1/x.zip is on a private network'],
      ['https://169.254.169.254/latest/x.zip', 'is on a private network'],
    ])
      expect((await defaultFetch(outside, url)).body.error).toContain(why)
  })

  it('fetches from this machine only when its server runs here, never because a request is addressed to it', async () => {
    const zips = { 'http://localhost:5211/chart.zip': zipExtension({ 'chart.js': 'export default {}' }) }
    const fetchFrom = async (studio: ReturnType<typeof studioWith>) => {
      await aLibrary(studio)
      await studio.send('POST', '/api/extensions/news/fetch', { url: 'http://localhost:5211/chart.zip' })
      return studio.fetched
    }
    expect(await fetchFrom(studioWith({ zips, host: 'localhost:5198' }))).toEqual(['http://localhost:5211/chart.zip'])
    expect(await fetchFrom(studioWith({ zips, onThisMachine: true }))).toEqual(['http://localhost:5211/chart.zip (local)'])
  })

  it('serves its scripts and styles as they are, and any other file sandboxed, so opened alone it runs nothing', async () => {
    const studio = await aLibrary()
    const files = { ...CHART, 'logo.svg': '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>' }
    const [kept] = (await studio.send('POST', '/api/extensions/news', { name: 'chart', ...bundle(files, CHART_MANIFEST) })).body.extensions
    const headersOf = async (file: string) => {
      const { headers } = await studio.send('GET', `/published/news/extensions/${kept.id}/${file}`)
      return [headers.get('x-content-type-options'), headers.get('content-security-policy')]
    }
    expect(await headersOf('chart.js')).toEqual(['nosniff', null])
    expect(await headersOf('chart.css')).toEqual(['nosniff', null])
    expect(await headersOf('logo.svg')).toEqual(['nosniff', expect.stringContaining('sandbox')])
    expect(await headersOf('extension.json')).toEqual(['nosniff', expect.stringContaining('sandbox')])
  })

  it('takes a dev link to a module as it is, keeping nothing, and publishing stops while it’s there', async () => {
    const studio = await aLibrary()
    const dev = 'http://localhost:5211/chart/src/index.ts'
    const [link] = (await studio.send('POST', '/api/extensions/news', { url: dev }, SIGNED_IN)).body.extensions
    expect(link).toMatchObject({ name: 'chart', id: 'dev-chart', dev, addedBy: 'sam@example.com' })
    const refused = await studio.send('POST', '/api/releases/news', publication())
    expect([refused.status, refused.body.error]).toEqual([409, 'chart is a dev link: add its build’s zip in its place before publishing.'])
    expect((await studio.send('DELETE', `/api/extensions/news/${link.id}`)).body.extensions).toEqual([])
    expect((await studio.send('POST', '/api/releases/news', publication())).status).toBe(201)
  })

  it('keeps a copy a release names once it’s taken off, and a release put back keeps its extensions again', async () => {
    const studio = await aLibrary()
    const [kept] = (await studio.send('POST', '/api/extensions/news', { name: 'bars.zip', ...bundle({ 'index.js': 'export default {}' }) })).body
      .extensions
    expect((await studio.send('POST', '/api/releases/news', publication([`extensions/${kept.id}/`]))).status).toBe(201)
    expect((await studio.send('GET', '/api/releases/news')).body.releases[0].extensions).toEqual([`extensions/${kept.id}/`])

    expect((await studio.send('DELETE', `/api/extensions/news/${kept.id}`)).body.extensions).toEqual([])
    expect((await studio.send('GET', `/published/news/extensions/${kept.id}/index.js`)).status).toBe(200)

    await studio.send('POST', '/api/releases/news/1/restore')
    expect((await studio.send('GET', '/api/extensions/news')).body.extensions).toEqual([
      { id: kept.id, name: 'bars', entry: 'index.js', styles: [], files: 1, size: 17 },
    ])
  })

  it('takes off a copy a release put back doesn’t name, saying so, and keeps it only while another release does', async () => {
    const studio = await aLibrary()
    expect((await studio.send('POST', '/api/releases/news', publication([]))).status).toBe(201)
    const [later] = (await studio.send('POST', '/api/extensions/news', { name: 'bars.zip', ...bundle({ 'index.js': 'export default {}' }) })).body
      .extensions
    expect((await studio.send('POST', '/api/releases/news/1/restore')).body.extensionsTakenOff).toEqual(['bars'])
    expect((await studio.send('GET', '/api/extensions/news')).body.extensions).toEqual([])
    expect((await studio.send('GET', `/published/news/extensions/${later.id}/index.js`)).status).toBe(404)
  })
})

// The module as it's mounted with no `fetch` of its own: its default, which fetches nothing private.
async function defaultFetch(studio: ReturnType<typeof studioWith>, url: string) {
  const handler = createHandler({ auth: () => true, modules: [extensions] })
  const request = new Request('https://studio.example.com/api/extensions/sport/fetch', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url }),
  })
  const answer = (await handler.fetch(request, { storage: studio.storage }))!
  return { status: answer.status, body: await answer.json() }
}
