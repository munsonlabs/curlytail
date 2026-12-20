// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { type StandInIssuer, standInIssuer } from '@munsonlabs/tokengate/standin'
import { type OidcRoles, createHandler, localOnly, oidc, oidcFromEnv } from '../src/index'
import { memoryStorage } from './memoryStorage'

const API = 'https://api.example.com'

let issuer: StandInIssuer

beforeEach(async () => {
  issuer = await standInIssuer()
})

function studioWith(roles: OidcRoles = {}) {
  const handler = createHandler({ auth: oidc({ issuer: issuer.issuer, audience: API, roles, fetch: issuer.fetch }) })
  const storage = memoryStorage()
  return async (claims: Record<string, unknown>, method: string, path: string, body?: unknown) => {
    const token = await issuer.sign({ aud: API, email_verified: true, ...claims })
    const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' }
    const request = new Request(`https://studio.example.com${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
    return (await handler.fetch(request, { storage }))!
  }
}

const ROLES: OidcRoles = { claim: 'studio_roles', admins: ['ada@example.com'] }

describe('a role from the sign-in', () => {
  it('makes everyone let in a publisher of everything while no role is set, as before there were roles', async () => {
    const ask = studioWith()
    const sam = { email: 'sam@example.com' }
    expect(await (await ask(sam, 'GET', '/api/me')).json()).toEqual({ person: 'sam@example.com', role: 'publisher', admin: true, roles: false })
    expect((await ask(sam, 'POST', '/api/libraries', { id: 'news' })).status).toBe(201)
    expect((await ask(sam, 'DELETE', '/api/libraries/news')).status).toBe(200)
  })

  it('lets a viewer look, an editor change drafts too, and a publisher publish and delete too, refusing the rest in a sentence', async () => {
    const ask = studioWith(ROLES)
    const viewer = { email: 'vic@example.com', studio_roles: 'viewer' }
    const editor = { email: 'ed@example.com', studio_roles: 'editor' }
    const publisher = { email: 'pat@example.com', studio_roles: 'publisher' }
    const admin = { email: 'ada@example.com' }
    await ask(admin, 'POST', '/api/libraries', { id: 'news' })
    await ask(admin, 'PUT', '/api/libraries/news/access', { access: { everyone: true, shares: [] } })

    expect((await ask(viewer, 'GET', '/api/libraries/news/drafts')).status).toBe(200)
    const refused = await ask(viewer, 'PUT', '/api/libraries/news/drafts', { widgets: [] })
    expect([refused.status, await refused.json()]).toEqual([403, { error: 'Only an editor or a publisher can do this: you’re a viewer of news.' }])
    expect((await ask(viewer, 'POST', '/api/libraries', { id: 'sport' })).status).toBe(403)

    expect((await ask(editor, 'PUT', '/api/libraries/news/drafts', { widgets: [] })).status).toBe(200)
    const notPublished = await ask(editor, 'PUT', '/api/published/deploy-check.json', {})
    expect([notPublished.status, await notPublished.json()]).toEqual([403, { error: 'Only a publisher can do this: you’re an editor.' }])
    expect((await ask(editor, 'DELETE', '/api/libraries/news')).status).toBe(403)
    expect((await ask(editor, 'PUT', '/api/settings', { settings: {} })).status).toBe(403)

    expect((await ask(publisher, 'PUT', '/api/published/deploy-check.json', {})).status).toBe(201)
    expect((await ask(publisher, 'DELETE', '/api/libraries/news')).status).toBe(200)
  })

  it('reads a role from the claim it names, one or several, the highest, and a script’s from its own token', async () => {
    const ask = studioWith(ROLES)
    const roleOf = async (claims: Record<string, unknown>) => (await (await ask(claims, 'GET', '/api/me')).json()).role
    expect(await roleOf({ email: 'ed@example.com', studio_roles: 'Editor' })).toBe('editor')
    expect(await roleOf({ email: 'pat@example.com', studio_roles: ['viewer', 'publisher'] })).toBe('publisher')
    expect(await roleOf({ client_id: 'pipeline', studio_roles: 'publisher' })).toBe('publisher')
    expect(await roleOf({ email: 'kit@example.com', studio_roles: ['owner', 7] })).toBe('viewer')
  })

  it('makes whoever’s token claims no role a viewer, as they were let in', async () => {
    const ask = studioWith(ROLES)
    expect(await (await ask({ email: 'kit@example.com' }, 'GET', '/api/me')).json()).toEqual({
      person: 'kit@example.com',
      role: 'viewer',
      admin: false,
      roles: true,
    })
  })

  it('makes an admin of whoever the claim says is one, or the admins’ list names by email, domain, group or client', async () => {
    const ask = studioWith({ claim: 'studio_roles', admins: ['ada@example.com', '@desk.example.com', 'owners', 'pipeline'] })
    const me = async (claims: Record<string, unknown>) => (await ask(claims, 'GET', '/api/me')).json()
    expect(await me({ email: 'root@example.com', studio_roles: ['admin'] })).toMatchObject({ role: 'publisher', admin: true })
    expect(await me({ email: 'Ada@example.com', studio_roles: 'viewer' })).toMatchObject({ role: 'publisher', admin: true })
    expect(await me({ email: 'pat@desk.example.com' })).toMatchObject({ admin: true })
    expect(await me({ email: 'kit@example.com', groups: ['Owners'] })).toMatchObject({ admin: true })
    expect(await me({ client_id: 'pipeline' })).toMatchObject({ admin: true })
    expect(await me({ email: 'ada@example.com', email_verified: false })).toMatchObject({ role: 'viewer', admin: false })
  })

  it('turns roles on with the admins’ list alone, everyone else a viewer', async () => {
    const ask = studioWith({ admins: ['ada@example.com'] })
    const me = async (claims: Record<string, unknown>) => (await ask(claims, 'GET', '/api/me')).json()
    expect(await me({ email: 'ada@example.com' })).toMatchObject({ role: 'publisher', admin: true, roles: true })
    expect(await me({ email: 'ed@example.com', studio_roles: 'editor' })).toMatchObject({ role: 'viewer', admin: false, roles: true })
  })

  it('reads the claim and the admins from a host’s env', async () => {
    const auth = oidcFromEnv(issuer.fetch)
    const handler = createHandler({ auth })
    const env = { OIDC_ISSUER: issuer.issuer, OIDC_AUDIENCE: API, OIDC_ROLE_CLAIM: 'studio_roles', OIDC_ADMINS: 'ada@example.com' }
    const me = async (claims: Record<string, unknown>) => {
      const request = new Request('https://studio.example.com/api/me', {
        headers: { authorization: `Bearer ${await issuer.sign({ aud: API, email_verified: true, ...claims })}` },
      })
      return (await handler.fetch(request, { storage: memoryStorage(), env }))!.json()
    }
    expect(await me({ email: 'ed@example.com', studio_roles: 'editor' })).toMatchObject({ role: 'editor', admin: false, roles: true })
    expect(await me({ email: 'ada@example.com' })).toMatchObject({ role: 'publisher', admin: true })
    expect(await me({ email: 'kit@example.com' })).toMatchObject({ role: 'viewer' })
  })

  it('gives this machine everything, as a dev server’s is yours', async () => {
    const handler = createHandler({ auth: localOnly })
    const answer = await handler.fetch(new Request('http://localhost:5197/api/me'), { storage: memoryStorage() })
    expect(await answer!.json()).toEqual({ person: 'this machine', role: 'publisher', admin: true, roles: false })
  })
})
