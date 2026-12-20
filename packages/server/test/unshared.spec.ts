// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { type StandInIssuer, standInIssuer } from '@munsonlabs/tokengate/standin'
import { createHandler, oidcFromEnv } from '../src/index'
import { memoryStorage } from './memoryStorage'

const API = 'https://api.example.com'

const ROLES_ON = { OIDC_ROLE_CLAIM: 'studio_role', OIDC_ADMINS: 'ada@example.com' }

let issuer: StandInIssuer

beforeEach(async () => {
  issuer = await standInIssuer()
})

// A studio whose libraries were made before roles were set: "news" there with no one it's shared with.
function studioMadeBefore(settings: Record<string, string> = ROLES_ON) {
  const storage = memoryStorage()
  storage.files.set('libraries.json', JSON.stringify([{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z' }]))
  const env = { OIDC_ISSUER: issuer.issuer, OIDC_AUDIENCE: API, ...settings }
  const handler = createHandler({ auth: oidcFromEnv(issuer.fetch) })
  const as = (claims: Record<string, unknown>) => async (method: string, path: string, body?: unknown) => {
    const token = await issuer.sign({ aud: API, email_verified: true, ...claims })
    const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' }
    const init = { method, headers, ...(body !== undefined && { body: JSON.stringify(body) }) }
    const answer = (await handler.fetch(new Request(`https://studio.example.com${path}`, init), { storage, env }))!
    return { status: answer.status, body: await answer.json() }
  }
  return { storage, as }
}

const listedIn = async (ask: ReturnType<ReturnType<typeof studioMadeBefore>['as']>) =>
  ((await ask('GET', '/api/libraries')).body.libraries as { id: string; role?: string }[]).map(({ id, role }) => `${id}:${role}`)

describe('a library made before any was shared', () => {
  it('is the admins’ alone, answered 404 to anyone else, whatever their role', async () => {
    const { as } = studioMadeBefore()
    const [ed, ada] = [as({ email: 'ed@example.com', studio_role: 'publisher' }), as({ email: 'ada@example.com' })]
    expect(await listedIn(ada)).toEqual(['news:publisher'])
    expect((await ada('GET', '/api/libraries/news/drafts')).status).toBe(200)
    expect((await ada('GET', '/api/libraries/news/access')).body).toEqual({ access: { shares: [] } })
    expect(await listedIn(ed)).toEqual([])
    expect(await ed('GET', '/api/libraries/news/drafts')).toEqual({ status: 404, body: { error: 'No library "news" here.' } })
  })

  it('has nothing written for it till its sharing is saved, then is seen by whoever it’s shared with', async () => {
    const { as, storage } = studioMadeBefore()
    const [ed, ada] = [as({ email: 'ed@example.com', studio_role: 'editor' }), as({ email: 'ada@example.com' })]
    expect((await ada('PUT', '/api/libraries/news/drafts', { widgets: [] })).status).toBe(200)
    expect(storage.files.has('libraries/news/access.json')).toBe(false)
    const shares = [
      { who: 'ada@example.com', role: 'publisher' },
      { who: 'ed@example.com', role: 'editor' },
    ]
    expect((await ada('PUT', '/api/libraries/news/access', { access: { shares } })).status).toBe(200)
    expect(JSON.parse(storage.files.get('libraries/news/access.json') as string)).toEqual({ shares })
    expect(await listedIn(ed)).toEqual(['news:editor'])
  })

  it('is everyone’s where roles are off', async () => {
    const { as, storage } = studioMadeBefore({})
    const kit = as({ email: 'kit@example.com' })
    expect(await listedIn(kit)).toEqual(['news:undefined'])
    expect((await kit('PUT', '/api/libraries/news/drafts', { widgets: [] })).status).toBe(200)
    expect(storage.files.has('libraries/news/access.json')).toBe(false)
  })

  it('reaches a script by its client’s id, at the role its token claims and in the libraries its client is given', async () => {
    const { as } = studioMadeBefore()
    const [pipeline, ada] = [as({ client_id: 'pipeline', studio_role: 'editor' }), as({ email: 'ada@example.com' })]
    expect((await pipeline('GET', '/api/me')).body).toEqual({ role: 'editor', admin: false, roles: true })
    expect((await pipeline('GET', '/api/libraries/news/drafts')).status).toBe(404)
    await ada('PUT', '/api/libraries/news/access', {
      access: {
        shares: [
          { who: 'ada@example.com', role: 'publisher' },
          { who: 'pipeline', role: 'viewer' },
        ],
      },
    })
    expect((await pipeline('GET', '/api/libraries/news/drafts')).status).toBe(200)
    expect((await pipeline('PUT', '/api/libraries/news/drafts', { widgets: [] })).body).toEqual({
      error: 'Only an editor or a publisher can do this: you’re a viewer of News.',
    })
    expect((await pipeline('POST', '/api/libraries', { id: 'scores' })).status).toBe(201)
    expect(await listedIn(pipeline)).toEqual(['news:viewer', 'scores:publisher'])
    expect((await as({ client_id: 'pipeline' })('POST', '/api/libraries', { id: 'weather' })).status).toBe(403)
  })

  it('makes an admin of a script whose client id the admins’ list names', async () => {
    const { as } = studioMadeBefore({ ...ROLES_ON, OIDC_ADMINS: 'ada@example.com, deployer' })
    const deployer = as({ client_id: 'deployer' })
    expect((await deployer('GET', '/api/me')).body).toEqual({ role: 'publisher', admin: true, roles: true })
    expect(await listedIn(deployer)).toEqual(['news:publisher'])
  })
})
