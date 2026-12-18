// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import { basicAuth, bearerToken, createHandler } from '@curlytail/server'
import { serveStudio } from '@curlytail/server/node'
import { siteFolder } from '@munsonlabs/sitefolder'

// Made up for the test, never a real one.
const PASSWORD = crypto.randomUUID()
const withPassword = (given, user = 'anyone') => ({ authorization: `Basic ${btoa(`${user}:${given}`)}` })
const PAGE = { accept: 'text/html,application/xhtml+xml' }

const closing = []
afterEach(async () => {
  while (closing.length) await closing.pop()()
})

const under = (folder) => (folder === '' ? '' : `${folder}/`)

/** Storage in a Map, the six functions as the contract says them, as a host's would. */
function memoryStorage() {
  const files = new Map()
  return {
    files,
    read: async (key) => files.get(key),
    readBytes: async (key) => (typeof files.get(key) === 'string' ? new TextEncoder().encode(files.get(key)) : files.get(key)),
    write: async (key, text) => void files.set(key, text),
    writeBytes: async (key, bytes) => void files.set(key, bytes),
    list: async (folder) => [...files.keys()].filter((key) => key.startsWith(under(folder))).sort(),
    async remove(key) {
      for (const each of files.keys()) if (each === key || each.startsWith(`${key}/`)) files.delete(each)
    },
  }
}

/** A built site, as `vite build` leaves one, with a hidden file beside it that must never be served, removed by `removing`. */
function aBuiltSite(removing = closing) {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-site-'))
  removing.push(async () => rmSync(folder, { recursive: true, force: true }))
  mkdirSync(join(folder, 'assets'))
  mkdirSync(join(folder, 'docs'))
  writeFileSync(join(folder, 'index.html'), '<div id="app"></div>')
  writeFileSync(join(folder, 'assets', 'index.4f2a.js'), 'export {}')
  writeFileSync(join(folder, 'docs', 'index.html'), '<p>docs</p>')
  writeFileSync(join(folder, 'logo.svg'), '<svg/>')
  writeFileSync(join(folder, '.env'), 'NOT=SERVED')
  return folder
}

describe('milestone 21: the password lock', () => {
  const lock = basicAuth((env) => env.STUDIO_PASSWORD)
  const env = { STUDIO_PASSWORD: PASSWORD }
  const signedIn = (headers, given = env) => lock(new Request('https://studio.example.com/', { headers }), given)

  it('lets in the browser’s login box sending the password, whatever name is typed beside it', async () => {
    expect(await signedIn(withPassword(PASSWORD))).toBe(true)
    expect(await signedIn(withPassword(PASSWORD, 'someone else'))).toBe(true)
    expect(await basicAuth(PASSWORD)(new Request('https://studio.example.com/', { headers: withPassword(PASSWORD) }), {})).toBe(true)
  })

  it('lets nobody in with the wrong password, none, another kind of login, a header that isn’t base64, or no password set', async () => {
    expect(await signedIn(withPassword('wrong'))).toBe(false)
    expect(await signedIn({})).toBe(false)
    expect(await signedIn({ authorization: `Bearer ${PASSWORD}` })).toBe(false)
    expect(await signedIn({ authorization: 'Basic %%%' })).toBe(false)
    expect(await signedIn(withPassword(''), {})).toBe(false)
  })

  it('asks for a password in the browser’s own box when it refuses', () => {
    expect(lock.asksFor).toMatch(/^Basic realm="Curlytail studio"/)
  })
})

describe('milestone 21: the page behind the same lock', () => {
  const handle = createHandler({ auth: basicAuth((env) => env.STUDIO_PASSWORD) })
  const host = { storage: memoryStorage(), env: { STUDIO_PASSWORD: PASSWORD }, page: () => new Response('the studio’s page') }
  const ask = (path, headers = {}) => handle(new Request(`https://studio.example.com${path}`, { headers }), host)

  it('answers a page asked for without the password 401, asking for it in a sentence, so the browser shows its login box', async () => {
    for (const asked of [ask('/'), ask('/libraries/news'), ask('/', withPassword('wrong'))]) {
      const answer = await asked
      expect(answer.status).toBe(401)
      expect(answer.headers.get('www-authenticate')).toMatch(/^Basic realm="Curlytail studio"/)
      expect(await answer.text()).toMatch(/^This studio is locked/)
    }
    expect((await ask('/api/libraries')).status).toBe(401)
  })

  it('lets the studio load with it, and never asks for what’s published', async () => {
    expect(await (await ask('/', withPassword(PASSWORD))).text()).toBe('the studio’s page')
    expect((await ask('/api/libraries', withPassword(PASSWORD))).status).toBe(200)
    const published = await ask('/published/news/index.json')
    expect(published.status).toBe(404)
    expect(published.headers.get('www-authenticate')).toBeNull()
  })

  it('refuses a page 403 behind a lock with nothing to ask for, as one in front of Access is', async () => {
    const behindAccess = createHandler({ auth: async () => false })
    const answer = await behindAccess(new Request('https://studio.example.com/'), host)
    expect([answer.status, answer.headers.get('www-authenticate')]).toEqual([403, null])
  })
})

describe('milestone 21: a built site’s folder', () => {
  const removing = []
  afterAll(async () => {
    while (removing.length) await removing.pop()()
  })
  const answer = siteFolder(aBuiltSite(removing), { immutable: /^\/assets\// })
  const ask = (path, init = {}) => answer(new Request(`https://example.com${path}`, init))

  it('answers its files with their types, a folder’s address its index.html', async () => {
    const logo = await ask('/logo.svg')
    expect([logo.status, logo.headers.get('content-type'), await logo.text()]).toEqual([200, 'image/svg+xml', '<svg/>'])
    expect(await (await ask('/')).text()).toBe('<div id="app"></div>')
    expect(await (await ask('/docs/')).text()).toBe('<p>docs</p>')
    expect((await ask('/assets/index.4f2a.js')).headers.get('content-type')).toBe('text/javascript; charset=utf-8')
  })

  it('answers a page address it hasn’t with its index.html, for the app’s router, but a missing file 404', async () => {
    expect(await (await ask('/libraries/news', { headers: PAGE })).text()).toBe('<div id="app"></div>')
    expect((await ask('/assets/gone.js', { headers: PAGE })).status).toBe(404)
    expect((await ask('/libraries/news')).status).toBe(404)
  })

  it('caches what never changes for good, asks about the rest each time, and says when it hasn’t changed', async () => {
    expect((await ask('/assets/index.4f2a.js')).headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    const home = await ask('/')
    expect(home.headers.get('cache-control')).toBe('no-cache')
    const again = await ask('/', { headers: { 'if-none-match': home.headers.get('etag') } })
    expect([again.status, await again.text()]).toEqual([304, ''])
  })

  it('answers HEAD with no body, and nothing but GET and HEAD', async () => {
    const head = await ask('/logo.svg', { method: 'HEAD' })
    expect([head.status, head.headers.get('content-length'), await head.text()]).toEqual([200, '6', ''])
    const post = await ask('/', { method: 'POST' })
    expect([post.status, post.headers.get('allow')]).toEqual([405, 'GET, HEAD'])
  })

  it('never answers a hidden file or anything outside the folder', async () => {
    for (const path of ['/.env', '/..%2fetc%2fpasswd', '/assets/..%5c..%5c.env', '/%E0%A4%A', '/a%00.js']) expect((await ask(path, { headers: PAGE })).status).toBe(404)
  })
})

describe('milestone 21: the studio served whole', () => {
  async function served(options = {}) {
    const storage = memoryStorage()
    const studio = await serveStudio({
      storage,
      pages: aBuiltSite(),
      port: 0,
      password: (env) => env.STUDIO_PASSWORD,
      env: { STUDIO_PASSWORD: PASSWORD },
      ...options,
    })
    closing.push(studio.close)
    return { storage, ask: (path, init = {}) => fetch(`${studio.url}${path}`, init) }
  }

  it('serves the built studio, its API and what’s published from one port', async () => {
    const { ask, storage } = await served()
    expect(await (await ask('/', { headers: withPassword(PASSWORD) })).text()).toBe('<div id="app"></div>')
    expect(await (await ask('/libraries/news', { headers: { ...withPassword(PASSWORD), ...PAGE } })).text()).toBe('<div id="app"></div>')
    const made = await ask('/api/libraries', {
      method: 'POST',
      headers: { ...withPassword(PASSWORD), 'content-type': 'application/json' },
      body: JSON.stringify({ id: 'news', name: 'News' }),
    })
    expect(made.status).toBe(201)
    await storage.write('published/news/index.json', '{"widgets":[]}')
    expect(await (await ask('/published/news/index.json')).json()).toEqual({ widgets: [] })
  })

  it('asks for the password on everything but what’s published', async () => {
    const { ask } = await served()
    for (const path of ['/', '/assets/index.4f2a.js', '/libraries/news', '/api/libraries']) {
      const answer = await ask(path, { headers: PAGE })
      expect(answer.status).toBe(401)
      expect(answer.headers.get('www-authenticate')).toMatch(/^Basic /)
    }
    expect((await ask('/published/news/index.json')).status).toBe(404)
  })

  it('takes any lock instead of the password, and refuses to start with none, both, or no build', async () => {
    const token = crypto.randomUUID()
    const { ask } = await served({ password: undefined, auth: bearerToken(token) })
    expect((await ask('/', { headers: { authorization: `Bearer ${token}` } })).status).toBe(200)
    const storage = memoryStorage()
    await expect(serveStudio({ storage, pages: aBuiltSite(), port: 0 })).rejects.toThrow('[curlytail] serveStudio needs a lock')
    await expect(serveStudio({ storage, pages: aBuiltSite(), port: 0, password: 'x', auth: bearerToken('y') })).rejects.toThrow('not both')
    await expect(serveStudio({ storage, pages: join(tmpdir(), 'no-such-build'), port: 0, password: 'x' })).rejects.toThrow('build the studio first')
  })
})
