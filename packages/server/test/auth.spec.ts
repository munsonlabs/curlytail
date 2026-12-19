// @vitest-environment node
import { describe, expect, it, vi } from 'vite-plus/test'
import { sameToken } from '../src/auth/sameToken'
import { cloudflarePages } from '../src/cloudflare/index'
import { anyOf, basicAuth, bearerToken, createHandler, localOnly } from '../src/index'
import type { Auth } from '../src/types/index'
import { fakeR2Bucket } from './fakeR2Bucket'
import { memoryStorage } from './memoryStorage'

const signedInWith = (authorization?: string) =>
  new Request('https://studio.example.com/api/health', { headers: authorization ? { authorization } : {} })

const basic = (user: string, password: string) => `Basic ${btoa(`${user}:${password}`)}`

function serverLockedWith(auth: Auth) {
  const handler = createHandler({ auth })
  const storage = memoryStorage()
  return async (path: string, init: RequestInit = {}) => (await handler.fetch(new Request(`https://studio.example.com${path}`, init), { storage }))!
}

describe('any of several locks', () => {
  it('lets in what any of them lets in, and asks for what the first that asks wants', async () => {
    const auth = anyOf(localOnly, basicAuth('s3cret'))
    expect(await auth(new Request('http://localhost:5197/api/health'), {})).toEqual({ person: 'this machine' })
    expect(await auth(signedInWith(basic('me', 's3cret')), {})).toBe(true)
    expect(await auth(signedInWith(), {})).toBe(false)
    expect(auth.asksFor).toBe(basicAuth('s3cret').asksFor)
  })
})

describe('a bearer token', () => {
  it('lets in the right token, and keeps out a wrong one or none', async () => {
    const auth = bearerToken('s3cret')
    expect(await auth(signedInWith('Bearer s3cret'), {})).toBe(true)
    for (const header of ['Bearer nope', 'Bearer s3cret2', 's3cret', undefined]) expect(await auth(signedInWith(header), {})).toBe(false)
  })

  it('is read from a Worker’s env with each request, and lets nobody in while it’s unset', async () => {
    const auth = bearerToken((env) => env.STUDIO_TOKEN)
    expect(await auth(signedInWith('Bearer s3cret'), { STUDIO_TOKEN: 's3cret' })).toBe(true)
    expect(await auth(signedInWith('Bearer undefined'), {})).toBe(false)
    expect(await auth(signedInWith('Bearer '), { STUDIO_TOKEN: '' })).toBe(false)
  })
})

describe('a password, as the browser’s login box sends it', () => {
  it('lets in the right one whatever the user’s name, colons and all, and keeps out a wrong one or none', async () => {
    const auth = basicAuth('a:long:one')
    expect(await auth(signedInWith(basic('anyone', 'a:long:one')), {})).toBe(true)
    for (const header of [basic('anyone', 'nope'), 'Basic !!!', 'Bearer a:long:one', undefined])
      expect(await auth(signedInWith(header), {})).toBe(false)
  })

  it('lets nobody in while it’s unset', async () => {
    expect(await basicAuth((env) => env.PASSWORD)(signedInWith(basic('me', '')), {})).toBe(false)
  })
})

describe('comparing tokens', () => {
  it('matches the same token only', async () => {
    expect(await sameToken('abc', 'abc')).toBe(true)
    for (const given of ['abd', 'ab', 'abcd', '']) expect(await sameToken(given, 'abc')).toBe(false)
  })

  it('does the same work to refuse a wrong token whatever its length or how much of it is right', async () => {
    const digest = vi.spyOn(crypto.subtle, 'digest')
    const expected = 'Bearer 3f9a2c7e1b5d8a4f6c0e9b2d7a1f5c3e'
    const wrong = ['Xearer 3f9a2c7e1b5d8a4f6c0e9b2d7a1f5c3e', 'Bearer 3f9a2c7e1b5d8a4f6c0e9b2d7a1f5c3f', 'B', `${expected}${'0'.repeat(96)}`]
    for (const given of wrong) expect(await sameToken(given, expected)).toBe(false)
    // Each compared as a digest of both, 32 bytes beside 32 bytes, every byte of them read.
    expect(digest).toHaveBeenCalledTimes(wrong.length * 2)
    const digests = await Promise.all(digest.mock.results.map(({ value }) => value as Promise<ArrayBuffer>))
    expect(new Set(digests.map((each) => each.byteLength))).toEqual(new Set([32]))
    digest.mockRestore()
  })
})

describe('a studio locked', () => {
  it('answers /api/ without the right header 401, asking for what the lock wants, and /published/ anyway', async () => {
    for (const [auth, asks] of [
      [bearerToken('s3cret'), 'Bearer realm="Curlytail studio"'],
      [basicAuth('s3cret'), 'Basic realm="Curlytail studio", charset="UTF-8"'],
    ] as const) {
      const ask = serverLockedWith(auth)
      const refused = await ask('/api/health')
      expect(refused.status).toBe(401)
      expect(refused.headers.get('www-authenticate')).toBe(asks)
      expect(await refused.json()).toEqual({ error: 'This studio is locked: send its password or token to come in.' })
      expect((await ask('/published/news/index.json')).status).toBe(404)
    }
    expect((await serverLockedWith(bearerToken('s3cret'))('/api/health', { headers: { authorization: 'Bearer s3cret' } })).status).toBe(200)
  })

  it('answers 403 for a lock that has nothing to ask for, as Access and the dev server’s localOnly have', async () => {
    const ask = serverLockedWith(localOnly)
    const refused = await ask('/api/health')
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

  it('in a Worker, reads its token from env, and asks the browser for its password on the page too', async () => {
    const env = { STUDIO_TOKEN: 's3cret', PASSWORD: 'p4ss', LIBRARIES: fakeR2Bucket() }
    const pages = (auth: Auth, path: string, headers: Record<string, string> = {}) =>
      cloudflarePages({ auth })({
        request: new Request(`https://studio.example.com${path}`, { headers }),
        env,
        next: async () => new Response('the page'),
      })

    expect(
      (
        await pages(
          bearerToken((each) => each.STUDIO_TOKEN),
          '/api/health',
          { authorization: 'Bearer s3cret' },
        )
      ).status,
    ).toBe(200)
    expect(
      (
        await pages(
          bearerToken((each) => each.STUDIO_TOKEN),
          '/api/health',
        )
      ).status,
    ).toBe(401)
    const page = await pages(
      basicAuth((each) => each.PASSWORD),
      '/',
    )
    expect(page.status).toBe(401)
    expect(page.headers.get('www-authenticate')).toMatch(/^Basic /)
    expect(
      await (
        await pages(
          basicAuth((each) => each.PASSWORD),
          '/',
          { authorization: basic('me', 'p4ss') },
        )
      ).text(),
    ).toBe('the page')
  })
})
