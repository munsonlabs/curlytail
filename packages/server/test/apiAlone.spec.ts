// @vitest-environment node
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { cloudflareWorker } from '../src/cloudflare/index'
import { serveStudio } from '../src/node/index'
import { fakeR2Bucket } from './fakeR2Bucket'
import { memoryStorage } from './memoryStorage'

const STUDIO = 'https://studio.example.com'
const signedIn = Object.assign((request: Request) => request.headers.get('authorization') === 'Bearer test-token', { asksFor: 'Bearer' })
const asEditor = { authorization: 'Bearer test-token', origin: STUDIO }

const closing: (() => Promise<unknown>)[] = []
afterEach(async () => {
  while (closing.length) await closing.pop()!()
})

describe('the server alone, the studio’s page served from its own address', () => {
  it('runs in Node without the studio’s files: its API and what’s published, a 404 for anything else', async () => {
    const studio = await serveStudio({ storage: memoryStorage(), port: 0, auth: signedIn, origins: [STUDIO] })
    closing.push(studio.close)
    const health = await fetch(`${studio.url}/api/health`, { headers: asEditor })
    expect([health.status, health.headers.get('access-control-allow-origin')]).toEqual([200, STUDIO])
    expect((await fetch(`${studio.url}/api/health`)).status).toBe(401)
    expect((await fetch(`${studio.url}/`)).status).toBe(404)
  })

  it('runs as a Worker, answering the studio’s addresses with CORS from its settings, and what’s published to anyone', async () => {
    const worker = cloudflareWorker({ auth: signedIn, edgeCache: () => undefined })
    const env = { LIBRARIES: fakeR2Bucket(), STUDIO_ORIGINS: `${STUDIO}, https://preview.example.com/` }
    const ask = (path: string, init: RequestInit = {}) => worker.fetch(new Request(`https://api.example.com${path}`, init), env)

    const preflight = await ask('/api/libraries', {
      method: 'OPTIONS',
      headers: { origin: 'https://preview.example.com', 'access-control-request-method': 'POST' },
    })
    expect([preflight.status, preflight.headers.get('access-control-allow-origin')]).toEqual([204, 'https://preview.example.com'])
    expect(preflight.headers.get('access-control-allow-headers')).toContain('authorization')

    const refused = await ask('/api/health', { headers: { origin: STUDIO } })
    expect([refused.status, refused.headers.get('access-control-allow-origin')]).toEqual([401, STUDIO])
    const fromElsewhere = await ask('/api/health', { headers: { ...asEditor, origin: 'https://other.example.com' } })
    expect(fromElsewhere.headers.get('access-control-allow-origin')).toBeNull()

    const put = await ask('/api/published/sample.json', {
      method: 'PUT',
      headers: { ...asEditor, 'content-type': 'application/json' },
      body: '{"ok":true}',
    })
    expect(put.status).toBe(201)
    const read = await ask('/published/sample.json', { headers: { origin: 'https://app.example.com' } })
    expect([read.status, read.headers.get('access-control-allow-origin'), await read.json()]).toEqual([200, '*', { ok: true }])
    expect((await ask('/')).status).toBe(404)
  })
})
