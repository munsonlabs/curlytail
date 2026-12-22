// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { modules } from 'studio-app/modules'
import worker from '../src/worker'

const STUDIO = 'https://studio.example.com'
const env = { STUDIO_ORIGINS: STUDIO }
const ask = (address: string, init: RequestInit = {}) => worker.fetch(new Request(address, init), env)

describe('the API as a Worker of its own', () => {
  it('answers what’s addressed to this machine only as `wrangler dev` serves it, and asks anything else for a token', async () => {
    const me = await worker.fetch(new Request('http://localhost:8788/api/me'), { ...env, LET_IN_THIS_MACHINE: 'true' })
    expect(me.status).toBe(200)
    expect((await ask('http://localhost:8788/api/me')).status).toBe(401)
    const refused = await ask('https://api.example.com/api/me')
    expect([refused.status, refused.headers.get('www-authenticate')]).toEqual([401, 'Bearer realm="Curlytail studio"'])
  })

  it('tells the studio’s page, at the address its settings name, what it may send, and no other site', async () => {
    const asking = (origin: string) =>
      ask('https://api.example.com/api/libraries', { method: 'OPTIONS', headers: { origin, 'access-control-request-method': 'POST' } })
    const fromStudio = await asking(STUDIO)
    expect([fromStudio.status, fromStudio.headers.get('access-control-allow-origin')]).toEqual([204, STUDIO])
    expect((await asking('https://other.example.com')).headers.get('access-control-allow-origin')).toBeNull()
  })

  it('runs the studio’s list of modules as their server parts: the inspector, layouts and webviews their names alone', () => {
    const answering = modules.filter((module) => typeof module.routes === 'function').map((module) => module.name)
    expect([modules.length, answering]).toEqual([7, ['ai', 'builds', 'extensions', 'releases']])
  })

  it('has no page: an address that isn’t its API or what’s published is a 404', async () => {
    expect((await ask('https://api.example.com/')).status).toBe(404)
  })
})
