// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { standInIssuer } from '@munsonlabs/tokengate/standin'
import { type Auth, type ServerModule, anyOf, createHandler, localOnly, oidc } from '../src/index'
import { memoryStorage } from './memoryStorage'

const API = 'https://api.example.com'

// A module's route answering who it was handed, as any route that records a person reads it.
const whoAsked: ServerModule = {
  name: 'who',
  routes(router) {
    router.get('/me', async (_request, context) => Response.json({ person: context.person ?? null }))
  },
}

async function personFor(auth: Auth, address: string, token?: string) {
  const handler = createHandler({ auth, modules: [whoAsked] })
  const request = new Request(address, { headers: token ? { authorization: `Bearer ${token}` } : {} })
  return ((await (await handler.fetch(request, { storage: memoryStorage() }))!.json()) as { person: string | null }).person
}

describe('the person a request came in as', () => {
  it('is the email in its token, handed to every route, never the provider’s own id', async () => {
    const issuer = await standInIssuer()
    const token = await issuer.sign({ aud: API, sub: 'provider-id-1', email: 'Sam@example.com' })
    expect(await personFor(oidc({ issuer: issuer.issuer, audience: API, fetch: issuer.fetch }), 'https://studio.example.com/api/who/me', token)).toBe(
      'sam@example.com',
    )
  })

  it('is the claim oidc() names, and nobody for a token without it, as a script’s', async () => {
    const issuer = await standInIssuer()
    const auth = oidc({ issuer: issuer.issuer, audience: API, person: 'preferred_username', fetch: issuer.fetch })
    const named = await issuer.sign({ aud: API, email: 'sam@example.com', preferred_username: 'sam' })
    expect(await personFor(auth, 'https://studio.example.com/api/who/me', named)).toBe('sam')
    expect(await personFor(auth, 'https://studio.example.com/api/who/me', await issuer.sign({ aud: API, client_id: 'pipeline' }))).toBeNull()
  })

  it('is a fixed name for this machine with localOnly, through anyOf too', async () => {
    expect(await personFor(localOnly, 'http://localhost:5197/api/who/me')).toBe('this machine')
    expect(
      await personFor(
        anyOf(() => false, localOnly),
        'http://127.0.0.1:5197/api/who/me',
      ),
    ).toBe('this machine')
  })

  it('is nobody for an auth that lets a request in knowing no one', async () => {
    expect(await personFor(() => true, 'https://studio.example.com/api/who/me')).toBeNull()
  })
})
