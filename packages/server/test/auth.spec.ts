// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { anyOf, createHandler, localOnly } from '../src/index'
import type { Auth } from '../src/types/index'
import { memoryStorage } from './memoryStorage'
import { tokenLock } from './tokenLock'

const signedInWith = (authorization?: string) =>
  new Request('https://studio.example.com/api/health', { headers: authorization ? { authorization } : {} })

function serverLockedWith(auth: Auth) {
  const handler = createHandler({ auth })
  const storage = memoryStorage()
  return async (path: string, init: RequestInit = {}) => (await handler.fetch(new Request(`https://studio.example.com${path}`, init), { storage }))!
}

describe('any of several locks', () => {
  it('lets in what any of them lets in, and asks for what the first that asks wants', async () => {
    const auth = anyOf(localOnly, tokenLock('s3cret'))
    expect(await auth(new Request('http://localhost:5197/api/health'), {})).toEqual({ person: 'this machine' })
    expect(await auth(signedInWith('Bearer s3cret'), {})).toBe(true)
    expect(await auth(signedInWith(), {})).toBe(false)
    expect(auth.asksFor).toBe(tokenLock('s3cret').asksFor)
  })
})

describe('a studio locked', () => {
  it('answers /api/ without the right header 401, asking for what the lock wants, and /published/ anyway', async () => {
    const ask = serverLockedWith(tokenLock('s3cret'))
    const refused = await ask('/api/me')
    expect(refused.status).toBe(401)
    expect(refused.headers.get('www-authenticate')).toBe('Bearer realm="Curlytail studio"')
    expect(await refused.json()).toEqual({ error: 'This studio is locked: sign in to come in.' })
    expect((await ask('/published/news/index.json')).status).toBe(404)
    expect((await ask('/api/me', { headers: { authorization: 'Bearer s3cret' } })).status).toBe(200)
  })

  it('answers whether it’s healthy to anyone, as a host’s checks ask unsigned, saying nothing of what it holds', async () => {
    const ask = serverLockedWith(tokenLock('s3cret'))
    const health = await ask('/api/health')
    expect([health.status, await health.json()]).toEqual([200, { ok: true, storage: true }])
  })

  it('answers 403 for a lock that has nothing to ask for, as the dev server’s localOnly has', async () => {
    const ask = serverLockedWith(localOnly)
    const refused = await ask('/api/me')
    expect(refused.status).toBe(403)
    expect(refused.headers.get('www-authenticate')).toBeNull()
  })

  it('refuses a POST that doesn’t say it’s JSON, as a form or text another site’s page sent would be', async () => {
    const ask = serverLockedWith(() => true)
    const sent = (headers: Record<string, string>) => ask('/api/libraries/news/images', { method: 'POST', headers, body: '{}' })
    expect(await (await sent({ 'content-type': 'text/plain' })).json()).toEqual({ error: 'Send JSON, and say so: Content-Type: application/json.' })
    expect((await sent({})).status).toBe(415)
    expect((await sent({ 'content-type': 'application/json' })).status).toBe(404)
  })
})
