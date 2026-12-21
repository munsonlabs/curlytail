// @vitest-environment node
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { serveApi } from '../src/node/index'
import { memoryStorage } from './memoryStorage'
import { tokenLock } from './tokenLock'

// Made up for the test, never a real one.
const TOKEN = crypto.randomUUID()
const SIGNED_IN = { authorization: `Bearer ${TOKEN}` }

const closing: (() => Promise<unknown>)[] = []
afterEach(async () => {
  while (closing.length) await closing.pop()!()
})

async function served() {
  const storage = memoryStorage()
  const api = await serveApi({ storage, port: 0, auth: tokenLock(TOKEN) })
  closing.push(api.close)
  const ask = (path: string, init: RequestInit = {}) => fetch(`${api.url}${path}`, init)
  return { ask, storage }
}

describe('serveApi', () => {
  it('answers its API and what’s published on one port, what’s published tagged so one unchanged is a 304', async () => {
    const { ask, storage } = await served()
    const made = await ask('/api/libraries', { method: 'POST', headers: { ...SIGNED_IN, 'content-type': 'application/json' }, body: '{"id":"news"}' })
    expect(made.status).toBe(201)
    expect((await (await ask('/api/libraries', { headers: SIGNED_IN })).json()).libraries).toEqual([expect.objectContaining({ id: 'news' })])
    await storage.write('published/news/index.json', '{"widgets":[]}')
    const published = await ask('/published/news/index.json')
    expect(await published.json()).toEqual({ widgets: [] })
    const unchanged = await ask('/published/news/index.json', { headers: { 'if-none-match': published.headers.get('etag')! } })
    expect(unchanged.status).toBe(304)
  })

  it('asks to sign in on the API, never on what’s published', async () => {
    const { ask } = await served()
    const refused = await ask('/api/libraries')
    expect([refused.status, refused.headers.get('www-authenticate')]).toEqual([401, 'Bearer realm="Curlytail studio"'])
    expect((await ask('/published/news/index.json')).status).toBe(404)
  })

  it('answers anything that isn’t the API or what’s published with a 404 in a sentence, signed in or not', async () => {
    const { ask } = await served()
    for (const headers of [{}, SIGNED_IN]) {
      const page = await ask('/libraries/news', { headers })
      expect([page.status, (await page.json()).error]).toEqual([404, expect.stringContaining('served from its own address')])
    }
    expect((await ask('/api/nothing', { headers: SIGNED_IN })).status).toBe(404)
  })

  it('refuses to start with no lock', async () => {
    await expect(serveApi({ storage: memoryStorage(), port: 0 } as never)).rejects.toThrow('[curlytail] serveApi needs a lock')
  })
})
