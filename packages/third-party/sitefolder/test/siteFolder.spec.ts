import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'
import { siteFolder } from '../src/index'

function aSite() {
  const folder = mkdtempSync(join(tmpdir(), 'sitefolder-'))
  mkdirSync(join(folder, 'assets'))
  mkdirSync(join(folder, 'docs'))
  writeFileSync(join(folder, 'index.html'), '<p>home</p>')
  writeFileSync(join(folder, 'assets', 'app.4f2a.js'), 'console.log(1)')
  writeFileSync(join(folder, 'docs', 'index.html'), '<p>docs</p>')
  writeFileSync(join(folder, 'logo.svg'), '<svg/>')
  writeFileSync(join(folder, '.env'), 'NOT=SERVED')
  writeFileSync(join(folder, '..secret'), 'nope')
  return folder
}

const PAGE = { accept: 'text/html,application/xhtml+xml' }

describe('a site’s folder', () => {
  const answer = siteFolder(aSite(), { immutable: /^\/assets\// })
  const ask = (path: string, init: RequestInit = {}) => answer(new Request(`https://example.com${path}`, init))

  it('answers its files with their types, a folder’s address its index.html', async () => {
    const logo = await ask('/logo.svg')
    expect([logo.status, logo.headers.get('content-type'), await logo.text()]).toEqual([200, 'image/svg+xml', '<svg/>'])
    expect(await (await ask('/')).text()).toBe('<p>home</p>')
    expect(await (await ask('/docs/')).text()).toBe('<p>docs</p>')
    expect((await ask('/assets/app.4f2a.js')).headers.get('content-type')).toBe('text/javascript; charset=utf-8')
  })

  it('answers a page address it hasn’t with its index.html, for the app’s router, but a missing file 404', async () => {
    expect(await (await ask('/libraries/news', { headers: PAGE })).text()).toBe('<p>home</p>')
    expect((await ask('/assets/gone.js', { headers: PAGE })).status).toBe(404)
    expect((await ask('/libraries/news')).status).toBe(404)
  })

  it('caches what never changes for good, asks about the rest each time, and says when it hasn’t changed', async () => {
    expect((await ask('/assets/app.4f2a.js')).headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    const home = await ask('/')
    expect(home.headers.get('cache-control')).toBe('no-cache')
    const again = await ask('/', { headers: { 'if-none-match': home.headers.get('etag')! } })
    expect([again.status, await again.text()]).toEqual([304, ''])
    expect((await ask('/assets/missing-page', { headers: PAGE })).headers.get('cache-control')).toBe('no-cache')
  })

  it('answers HEAD with no body, and nothing but GET and HEAD', async () => {
    const head = await ask('/logo.svg', { method: 'HEAD' })
    expect([head.status, head.headers.get('content-length'), await head.text()]).toEqual([200, '6', ''])
    const post = await ask('/', { method: 'POST' })
    expect([post.status, post.headers.get('allow')]).toEqual([405, 'GET, HEAD'])
  })

  it('never answers a hidden file or anything outside the folder', async () => {
    for (const path of ['/.env', '/..%2fetc%2fpasswd', '/assets/..%5c..%5c.env', '/%E0%A4%A', '/a%00.js', '/..secret'])
      expect((await ask(path, { headers: PAGE })).status).toBe(404)
    // An address climbs no higher than the site's top, so this one is a page of the app.
    expect(await (await ask('/%2e%2e/etc/passwd', { headers: PAGE })).text()).toBe('<p>home</p>')
  })
})
