// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { serveStudio } from '../src/node/index'
import { memoryStorage } from './memoryStorage'
import { tokenLock } from './tokenLock'

// Made up for the test, never a real one.
const TOKEN = crypto.randomUUID()
const SIGNED_IN = { authorization: `Bearer ${TOKEN}` }
const PAGE = { accept: 'text/html' }

const closing: (() => Promise<unknown>)[] = []
afterEach(async () => {
  while (closing.length) await closing.pop()!()
})

// A studio's build, as `vp build` leaves it.
function builtStudio() {
  const pages = mkdtempSync(join(tmpdir(), 'curlytail-pages-'))
  closing.push(async () => rmSync(pages, { recursive: true, force: true }))
  mkdirSync(join(pages, 'assets'))
  writeFileSync(join(pages, 'index.html'), '<div id="app"></div>')
  writeFileSync(join(pages, 'assets', 'index.4f2a.js'), 'export {}')
  return pages
}

async function served(options: Partial<Parameters<typeof serveStudio>[0]> = {}) {
  const storage = memoryStorage()
  const studio = await serveStudio({
    storage,
    pages: builtStudio(),
    port: 0,
    auth: tokenLock(TOKEN),
    ...options,
  })
  closing.push(studio.close)
  const ask = (path: string, init: RequestInit = {}) => fetch(`${studio.url}${path}`, init)
  return { ask, storage }
}

describe('serveStudio', () => {
  it('serves the built studio, its API and what’s published on one port', async () => {
    const { ask, storage } = await served()
    expect(await (await ask('/', { headers: SIGNED_IN })).text()).toBe('<div id="app"></div>')
    const script = await ask('/assets/index.4f2a.js', { headers: SIGNED_IN })
    expect([script.headers.get('content-type'), script.headers.get('cache-control')]).toEqual([
      'text/javascript; charset=utf-8',
      'public, max-age=31536000, immutable',
    ])
    const made = await ask('/api/libraries', { method: 'POST', headers: { ...SIGNED_IN, 'content-type': 'application/json' }, body: '{"id":"news"}' })
    expect(made.status).toBe(201)
    expect((await (await ask('/api/libraries', { headers: SIGNED_IN })).json()).libraries).toEqual([expect.objectContaining({ id: 'news' })])
    await storage.write('published/news/index.json', '{"widgets":[]}')
    const published = await ask('/published/news/index.json')
    expect(await published.json()).toEqual({ widgets: [] })
    const unchanged = await ask('/published/news/index.json', { headers: { 'if-none-match': published.headers.get('etag')! } })
    expect(unchanged.status).toBe(304)
  })

  it('asks to sign in on everything but what’s published', async () => {
    const { ask } = await served()
    for (const path of ['/', '/assets/index.4f2a.js', '/libraries/news', '/api/libraries']) {
      const answer = await ask(path, { headers: PAGE })
      expect(answer.status).toBe(401)
      expect(answer.headers.get('www-authenticate')).toMatch(/^Bearer /)
    }
    expect((await ask('/published/news/index.json')).status).toBe(404)
  })

  it('answers any page address it hasn’t with the studio’s index.html, for its router, but a missing file 404', async () => {
    const { ask } = await served()
    expect(await (await ask('/libraries/news/widgets', { headers: { ...SIGNED_IN, ...PAGE } })).text()).toBe('<div id="app"></div>')
    expect((await ask('/assets/gone.js', { headers: { ...SIGNED_IN, ...PAGE } })).status).toBe(404)
    expect((await ask('/api/nothing', { headers: SIGNED_IN })).status).toBe(404)
  })

  it('refuses to start with no lock, or with pages that aren’t a build', async () => {
    const storage = memoryStorage()
    await expect(serveStudio({ storage, pages: builtStudio(), port: 0 } as never)).rejects.toThrow('[curlytail] serveStudio needs a lock')
    await expect(serveStudio({ storage, pages: join(tmpdir(), 'no-such-build'), port: 0, auth: tokenLock(TOKEN) })).rejects.toThrow(
      'build the studio first',
    )
  })
})
