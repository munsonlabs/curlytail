// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import worker from '../src/worker'

const STUDIO = 'https://studio.example.com'
const env = { STUDIO_ORIGINS: STUDIO }
const ask = (address: string, init: RequestInit = {}) => worker.fetch(new Request(address, init), env)

describe('the API as a Worker of its own', () => {
  it('answers its API, signed in, and what’s addressed to this machine, as `wrangler dev` serves it', async () => {
    const health = await ask('http://localhost:8788/api/health')
    expect([health.status, await health.json()]).toEqual([200, { ok: true, storage: false }])
    const refused = await ask('https://api.example.com/api/health')
    expect([refused.status, refused.headers.get('www-authenticate')]).toEqual([401, 'Bearer realm="Curlytail studio"'])
  })

  it('tells the studio’s page, at the address its settings name, what it may send, and no other site', async () => {
    const asking = (origin: string) =>
      ask('https://api.example.com/api/libraries', { method: 'OPTIONS', headers: { origin, 'access-control-request-method': 'POST' } })
    const fromStudio = await asking(STUDIO)
    expect([fromStudio.status, fromStudio.headers.get('access-control-allow-origin')]).toEqual([204, STUDIO])
    expect((await asking('https://other.example.com')).headers.get('access-control-allow-origin')).toBeNull()
  })

  it('has no page: an address that isn’t its API or what’s published is a 404', async () => {
    expect((await ask('https://api.example.com/')).status).toBe(404)
  })
})
