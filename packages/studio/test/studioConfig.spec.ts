import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { readStudioConfig } from '@curlytail/studio'

const STUDIO = 'https://studio.example.com'

afterEach(() => vi.unstubAllGlobals())

// The studio's own address answering `/studio.json` with `body` (a 404 when there's none), keeping what was asked.
function serving(body?: unknown, status = 200) {
  const asked: { address: string; init?: RequestInit }[] = []
  vi.stubGlobal('fetch', async (address: string, init?: RequestInit) => {
    asked.push({ address, init })
    if (body === undefined) return new Response('', { status: 404 })
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
  })
  return asked
}

const OIDC = { issuer: 'https://auth.example.com', clientId: 'studio', audience: 'https://api.example.com' }

describe('the studio’s config, /studio.json on its own address', () => {
  it('is read afresh from the studio’s own origin, its API and the provider it signs in with', async () => {
    const asked = serving({ api: 'https://api.example.com', oidc: { ...OIDC, scope: 'openid email' } })
    expect(await readStudioConfig({ origin: STUDIO })).toEqual({
      config: { api: 'https://api.example.com', oidc: { ...OIDC, scope: 'openid email' } },
    })
    expect(asked).toEqual([{ address: `${STUDIO}/studio.json`, init: { cache: 'no-cache' } }])
  })

  it('is the page’s own origin as its API, and nobody signed in, with no file there', async () => {
    serving()
    expect(await readStudioConfig({ origin: STUDIO })).toEqual({ config: { api: STUDIO } })
  })

  it('takes plain http only on this machine, for the API and the issuer alike', async () => {
    serving({ api: 'http://localhost:5198', oidc: { ...OIDC, issuer: 'http://127.0.0.1:8089/dev' } })
    expect((await readStudioConfig({ origin: 'http://localhost:5197' })).config).toMatchObject({ api: 'http://localhost:5198' })
    serving({ api: 'http://api.example.com' })
    expect(await readStudioConfig({ origin: STUDIO })).toEqual({
      problem: "[curlytail] /studio.json's api, http://api.example.com, isn't an https:// address.",
    })
    serving({ api: 'https://api.example.com', oidc: { ...OIDC, issuer: 'http://auth.example.com' } })
    expect(await readStudioConfig({ origin: STUDIO })).toEqual({
      problem: "[curlytail] /studio.json's oidc.issuer, http://auth.example.com, isn't an https:// address.",
    })
  })

  it('says what’s wrong with a file that isn’t JSON, isn’t the shape, or names half a provider, rather than failing', async () => {
    const problemFor = async (body: unknown, status?: number) => (serving(body, status), (await readStudioConfig({ origin: STUDIO })).problem)
    expect(await problemFor('{ not json')).toBe("[curlytail] /studio.json isn't JSON.")
    expect(await problemFor(['https://api.example.com'])).toBe('[curlytail] /studio.json isn\'t a JSON object: { "api", "oidc" }.')
    expect(await problemFor({ api: 42 })).toBe("[curlytail] /studio.json's api is an address.")
    expect(await problemFor({ oidc: { issuer: 'https://auth.example.com' } })).toBe(
      "[curlytail] /studio.json's oidc needs its provider's issuer and the studio's clientId.",
    )
    expect(await problemFor({}, 500)).toBe('[curlytail] /studio.json answered 500.')
  })

  it('is never changed by the page’s own address', async () => {
    history.replaceState(null, '', '/?api=https://elsewhere.example.com#studio.json')
    const asked = serving({ api: 'https://api.example.com' })
    expect((await readStudioConfig()).config).toEqual({ api: 'https://api.example.com' })
    expect(asked[0]!.address).toBe(`${location.origin}/studio.json`)
  })
})
