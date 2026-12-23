// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { type StandInIssuer, standInIssuer } from '@curlytail/sdk/oidc/standin'
import { createHandler, memoryStorage, oidc, oidcFromEnv } from '../src/index'

const API = 'https://api.example.com'

let issuer: StandInIssuer

beforeEach(async () => {
  issuer = await standInIssuer()
})

const carrying = (token?: string) =>
  new Request('https://studio.example.com/api/me', { headers: token === undefined ? {} : { authorization: `Bearer ${token}` } })

const signedAs = (claims: Record<string, unknown>) => issuer.sign({ aud: API, email_verified: true, ...claims })

describe('a bearer token from an OIDC provider', () => {
  it('lets in a request whose token the issuer signed for this audience, and answers any other 401 asking for one', async () => {
    const handler = createHandler({ auth: oidc({ issuer: issuer.issuer, audience: API, fetch: issuer.fetch }) })
    const storage = memoryStorage()
    const good = await handler.fetch(carrying(await signedAs({ email: 'sam@example.com' })), { storage })
    expect(good!.status).toBe(200)
    for (const token of [undefined, 'not-a-token', await issuer.sign({ aud: 'https://other.example.com' })]) {
      const refused = await handler.fetch(carrying(token), { storage })
      expect(refused!.status).toBe(401)
      expect(refused!.headers.get('www-authenticate')).toBe(
        'Bearer realm="Curlytail studio", resource_metadata="https://studio.example.com/.well-known/oauth-protected-resource/api/me"',
      )
    }
  })

  it('refuses a token from another issuer, signed by another key, or run out', async () => {
    const auth = oidc({ issuer: issuer.issuer, audience: API, fetch: issuer.fetch })
    const wrongIssuer = await issuer.sign({ aud: API }, { issuer: 'https://elsewhere.example.com' })
    const wrongKey = await issuer.sign({ aud: API }, { stranger: true })
    const runOut = await issuer.sign({ aud: API }, { expiresIn: -3600 })
    for (const token of [wrongIssuer, wrongKey, runOut]) expect(await auth(carrying(token), {})).toBe(false)
  })

  it('takes, for a provider whose tokens carry no audience, one given to its client', async () => {
    const auth = oidc({ issuer: issuer.issuer, clientId: 'studio', fetch: issuer.fetch })
    expect(await auth(carrying(await issuer.sign({ client_id: 'studio' })), {})).toBeTruthy()
    expect(await auth(carrying(await issuer.sign({ client_id: 'another' })), {})).toBe(false)
  })

  it('lets in only the emails, domains, groups or clients it allows, each read by the claim it’s told', async () => {
    const auth = oidc({
      issuer: issuer.issuer,
      audience: API,
      allow: { emails: ['Sam@example.com'], domains: 'newsroom.example.com, desk.example.com', groups: ['editors'], clients: ['pipeline'] },
      claims: { groups: 'roles' },
      fetch: issuer.fetch,
    })
    const lets = async (claims: Record<string, unknown>) => auth(carrying(await signedAs(claims)), {})
    expect(await lets({ email: 'sam@example.com' })).toBeTruthy()
    expect(await lets({ email: 'kit@desk.example.com' })).toBeTruthy()
    expect(await lets({ email: 'kit@other.example.com', roles: ['editors'] })).toBeTruthy()
    expect(await lets({ client_id: 'pipeline' })).toBeTruthy()
    expect(await lets({ email: 'kit@other.example.com', azp: 'pipeline' })).toBe(false)
    expect(await lets({ email: 'kit@other.example.com', groups: ['editors'] })).toBe(false)
    expect(await lets({ email: 'sam@example.com', email_verified: false })).toBe(false)
    expect(await lets({})).toBe(false)
  })

  it('trusts an email only where the token says it was verified, unless told to trust one it doesn’t say of', async () => {
    const allowing = (env = {}) => {
      const auth = oidcFromEnv(issuer.fetch)
      const settings = { OIDC_ISSUER: issuer.issuer, OIDC_AUDIENCE: API, OIDC_ALLOW_EMAILS: 'sam@example.com', ...env }
      return async (claims: Record<string, unknown>) => !!(await auth(carrying(await issuer.sign({ aud: API, ...claims })), settings))
    }
    const strict = allowing()
    expect([await strict({ email: 'sam@example.com', email_verified: true }), await strict({ email: 'sam@example.com' })]).toEqual([true, false])
    const trusting = allowing({ OIDC_TRUST_UNVERIFIED_EMAIL: 'true' })
    expect([await trusting({ email: 'sam@example.com' }), await trusting({ email: 'sam@example.com', email_verified: false })]).toEqual([true, false])
  })

  it('answers 503 in a sentence, and logs it, when the issuer can’t be read, so a studio doesn’t send its person to sign in again', async () => {
    const issuerDown = async () => new Response('', { status: 500 })
    const handler = createHandler({ auth: oidc({ issuer: issuer.issuer, audience: API, fetch: issuerDown }) })
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
    const answer = await handler.fetch(carrying(await signedAs({ email: 'sam@example.com' })), { storage: memoryStorage() })
    const problem = `The issuer's configuration, ${issuer.issuer}/.well-known/openid-configuration, answered 500.`
    expect([answer!.status, await answer!.json()]).toEqual([503, { error: `The sign-in provider failed: ${problem}` }])
    expect(logged).toHaveBeenCalledWith('[curlytail-server]', `The sign-in provider failed: ${problem}`)
    logged.mockRestore()
  })

  it('reads each setting from a host’s env with each request, and lets nobody in while they’re unset', async () => {
    const auth = oidcFromEnv(issuer.fetch)
    const token = await signedAs({ email: 'sam@example.com' })
    expect(await auth(carrying(token), { OIDC_ISSUER: issuer.issuer, OIDC_AUDIENCE: API })).toBeTruthy()
    expect(await auth(carrying(token), { OIDC_ISSUER: issuer.issuer, OIDC_AUDIENCE: API, OIDC_ALLOW_DOMAINS: 'other.example.com' })).toBe(false)
    expect(await auth(carrying(token), { OIDC_ISSUER: issuer.issuer })).toBe(false)
    expect(await auth(carrying(token), {})).toBe(false)
  })

  it('throws for one made with no issuer, or with neither an audience nor a client', () => {
    expect(() => oidc({ issuer: '', audience: API })).toThrow('[curlytail] oidc needs the issuer')
    expect(() => oidc({ issuer: issuer.issuer })).toThrow('[curlytail] oidc needs an audience')
  })
})
