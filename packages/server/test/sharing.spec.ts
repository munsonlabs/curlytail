// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { type StandInIssuer, standInIssuer } from '@munsonlabs/tokengate/standin'
import { type ModuleStore, type OidcRoles, type ServerModule, createHandler, oidc } from '../src/index'
import { memoryStorage } from './memoryStorage'

const API = 'https://api.example.com'

const ROLES: OidcRoles = { claim: 'studio_role', admins: ['ada@example.com'] }

// What the provider puts in each one's role claim; kit has none, so is a viewer.
const ROLE_CLAIMED: Record<string, string> = { 'ed@example.com': 'editor', 'sam@example.com': 'editor', 'pat@example.com': 'publisher' }

let issuer: StandInIssuer

beforeEach(async () => {
  issuer = await standInIssuer()
})

function studio(roles: OidcRoles = ROLES, modules: ServerModule[] = []) {
  const handler = createHandler({ auth: oidc({ issuer: issuer.issuer, audience: API, roles, fetch: issuer.fetch }), modules })
  const storage = memoryStorage()
  const as = (claims: Record<string, unknown>) => async (method: string, path: string, body?: unknown) => {
    const token = await issuer.sign({ aud: API, studio_role: ROLE_CLAIMED[claims.email as string], ...claims })
    const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' }
    const init = { method, headers, ...(body !== undefined && { body: JSON.stringify(body) }) }
    const answer = (await handler.fetch(new Request(`https://studio.example.com${path}`, init), { storage }))!
    return { status: answer.status, body: await answer.json() }
  }
  return { storage, as }
}

const listedIn = async (ask: ReturnType<ReturnType<typeof studio>['as']>, path = '/api/libraries') =>
  ((await ask('GET', path)).body.libraries as { id: string; role?: string }[]).map(({ id, role }) => `${id}:${role}`)

describe('a library shared with the people it’s for', () => {
  it('is its maker’s to publish, and nobody else’s to see till it’s shared', async () => {
    const { as, storage } = studio()
    const [ed, kit] = [as({ email: 'ed@example.com' }), as({ email: 'kit@example.com' })]
    expect((await ed('POST', '/api/libraries', { id: 'news', name: 'News' })).status).toBe(201)
    expect(JSON.parse(storage.files.get('libraries/news/access.json') as string)).toEqual({
      shares: [{ who: 'ed@example.com', role: 'publisher' }],
    })
    expect(await listedIn(ed)).toEqual(['news:publisher'])
    expect(await listedIn(kit)).toEqual([])
    expect(await listedIn(kit, '/api/libraries/summary')).toEqual([])
    expect(await kit('GET', '/api/libraries/news/drafts')).toEqual({ status: 404, body: { error: 'No library "news" here.' } })
    expect((await kit('GET', '/api/libraries/news.player/drafts')).status).toBe(404)
  })

  it('isn’t made for someone with no verified email or client to share it with, as no one but the admins would see it', async () => {
    const { as, storage } = studio()
    const unverified = as({ email: 'ed@example.com', email_verified: undefined })
    expect(await unverified('POST', '/api/libraries', { id: 'news' })).toEqual({
      status: 403,
      body: { error: expect.stringContaining('no verified email or client') },
    })
    expect(storage.files.size).toBe(0)
  })

  it('shows each it’s shared with at their role in it, a group’s or their own, the higher', async () => {
    const { as } = studio()
    const [ed, kit, sam] = [as({ email: 'ed@example.com' }), as({ email: 'kit@example.com', groups: ['Desk'] }), as({ email: 'sam@example.com' })]
    await ed('POST', '/api/libraries', { id: 'news', name: 'News' })
    const shared = await ed('PUT', '/api/libraries/news/access', {
      access: {
        shares: [
          { who: 'ed@example.com', role: 'publisher' },
          { who: 'Kit@Example.com', role: 'editor' },
          { who: 'desk', role: 'viewer' },
          { who: '@example.com', role: 'viewer' },
        ],
      },
    })
    expect(shared.body.access.shares[1]).toEqual({ who: 'kit@example.com', role: 'editor' })
    expect(await listedIn(kit)).toEqual(['news:editor'])
    expect(await listedIn(sam)).toEqual(['news:viewer'])
    expect((await kit('PUT', '/api/libraries/news/drafts', { widgets: [] })).status).toBe(200)
    expect(await kit('DELETE', '/api/libraries/news')).toEqual({
      status: 403,
      body: { error: 'Only a publisher can do this: you’re an editor of News.' },
    })
    expect((await sam('PUT', '/api/libraries/news/drafts', { widgets: [] })).status).toBe(403)
  })

  it('is shared by its publishers alone, who can’t leave it with nobody to publish it', async () => {
    const { as } = studio()
    const [ed, sam] = [as({ email: 'ed@example.com' }), as({ email: 'sam@example.com' })]
    await ed('POST', '/api/libraries', { id: 'news' })
    await ed('PUT', '/api/libraries/news/access', {
      access: {
        shares: [
          { who: 'ed@example.com', role: 'publisher' },
          { who: 'sam@example.com', role: 'editor' },
        ],
      },
    })
    expect((await sam('GET', '/api/libraries/news/access')).body.access.shares).toHaveLength(2)
    expect((await sam('PUT', '/api/libraries/news/access', { access: { shares: [{ who: 'sam@example.com', role: 'publisher' }] } })).status).toBe(403)
    expect((await ed('PUT', '/api/libraries/news/access', { access: { shares: [{ who: 'sam@example.com', role: 'editor' }] } })).body).toEqual({
      error: 'Leave it someone to publish it: a publisher, or everyone at their own role.',
    })
    expect((await ed('PUT', '/api/libraries/news/access', { access: { shares: [{ who: 'sam@example.com', role: 'owner' }] } })).body).toEqual({
      error: '"owner" isn’t a role: one of viewer, editor, publisher.',
    })
    expect((await ed('PUT', '/api/libraries/news/access', { access: { everyone: true, shares: [] } })).status).toBe(200)
    expect(await listedIn(sam)).toEqual(['news:editor'])
  })

  it('lets the admins see and share every library, whoever it’s shared with', async () => {
    const { as } = studio()
    const [ed, ada] = [as({ email: 'ed@example.com' }), as({ email: 'ada@example.com' })]
    await ed('POST', '/api/libraries', { id: 'news' })
    expect(await listedIn(ada)).toEqual(['news:publisher'])
    expect((await ada('PUT', '/api/libraries/news/access', { access: { shares: [{ who: 'ada@example.com', role: 'publisher' }] } })).status).toBe(200)
    expect(await listedIn(ed)).toEqual([])
  })

  it('refuses a path naming something that isn’t a library, even to a module’s route that reads it as it was sent', async () => {
    const asSent: ServerModule = {
      name: 'as-sent',
      routes: (router) => router.get('/:library', async (_request, context) => Response.json({ library: context.params.library })),
    }
    const { as } = studio(ROLES, [asSent])
    const [ed, kit] = [as({ email: 'ed@example.com' }), as({ email: 'kit@example.com' })]
    await ed('POST', '/api/libraries', { id: 'news' })
    expect((await kit('GET', '/api/as-sent/news')).status).toBe(404)
    for (const named of ['news/parts/player', 'news.preview'])
      expect(await kit('GET', `/api/as-sent/${encodeURIComponent(named)}`)).toEqual({ status: 404, body: { error: `No library "${named}" here.` } })
  })

  it('goes to the trash with its sharing, listed there for its publishers, who bring it back as it was, and nobody else', async () => {
    const { as } = studio()
    const [ed, sam] = [as({ email: 'ed@example.com' }), as({ email: 'sam@example.com' })]
    const pat = as({ email: 'pat@example.com' })
    await ed('POST', '/api/libraries', { id: 'news' })
    await ed('PUT', '/api/libraries/news/access', {
      access: {
        shares: [
          { who: 'ed@example.com', role: 'publisher' },
          { who: 'sam@example.com', role: 'editor' },
        ],
      },
    })
    expect((await ed('DELETE', '/api/libraries/news')).status).toBe(200)
    expect(await listedIn(ed, '/api/libraries/trash')).toEqual(['news:publisher'])
    expect(await listedIn(sam, '/api/libraries/trash')).toEqual([])
    expect((await sam('POST', '/api/libraries/trash/news/restore')).status).toBe(403)
    expect(await pat('POST', '/api/libraries/trash/news/restore')).toEqual({ status: 404, body: { error: 'No library "news" in the trash.' } })
    expect((await ed('POST', '/api/libraries/trash/news/restore')).status).toBe(200)
    expect(await listedIn(sam)).toEqual(['news:editor'])
  })

  it('leaves every library to everyone, its list as it was, where no role is set', async () => {
    const { as, storage } = studio({})
    const ed = as({ email: 'ed@example.com' })
    await ed('POST', '/api/libraries', { id: 'news' })
    expect(storage.files.has('libraries/news/access.json')).toBe(false)
    expect((await ed('GET', '/api/libraries')).body.libraries).toEqual([{ id: 'news', name: 'news', createdAt: expect.any(String), widgets: 0 }])
    expect(await listedIn(as({ email: 'kit@example.com' }))).toEqual(['news:undefined'])
  })
})

interface Sharing {
  libraries(context: { store: ModuleStore }): Promise<{ id: string; role?: string }[]>
}

// A module answering across libraries, as builds' app list does: it has no list of every library but the server's service.
const shelf: ServerModule = {
  name: 'shelf',
  routes(router, { service }) {
    router.get('/', async (_request, context) => {
      if ('libraries' in context.store) throw new Error('A module’s store lists every library.')
      return Response.json({ libraries: await service<Sharing>('sharing')!.libraries(context) })
    })
  },
}

async function twoLibraries(roles?: OidcRoles) {
  const { as } = studio(roles, [shelf])
  const ed = as({ email: 'ed@example.com' })
  await ed('POST', '/api/libraries', { id: 'news' })
  await ed('POST', '/api/libraries', { id: 'sport' })
  const shares = [
    { who: 'ed@example.com', role: 'publisher' },
    { who: 'kit@example.com', role: 'viewer' },
  ]
  await ed('PUT', '/api/libraries/news/access', { access: { shares } })
  return as
}

describe('a module answering across libraries', () => {
  it('lists through the server’s sharing service only those the person may see, at their role in each', async () => {
    const as = await twoLibraries()
    expect(await listedIn(as({ email: 'kit@example.com' }), '/api/shelf/')).toEqual(['news:viewer'])
    expect(await listedIn(as({ email: 'ed@example.com' }), '/api/shelf/')).toEqual(['news:publisher', 'sport:publisher'])
  })

  it('lists every library for an admin, and for anyone where no role is set', async () => {
    expect(await listedIn((await twoLibraries())({ email: 'ada@example.com' }), '/api/shelf/')).toEqual(['news:publisher', 'sport:publisher'])
    expect(await listedIn((await twoLibraries({}))({ email: 'kit@example.com' }), '/api/shelf/')).toEqual(['news:undefined', 'sport:undefined'])
  })

  it('can’t be provided by a module, as the server offers it itself', () => {
    const impostor: ServerModule = { name: 'impostor', provides: { sharing: {} } }
    expect(() => createHandler({ auth: () => true, modules: [impostor] })).toThrow(
      `[curlytail] The server offers the "sharing" service itself: "impostor" can't provide one.`,
    )
  })
})
