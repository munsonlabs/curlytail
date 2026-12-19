import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { type StandInIssuer, standInIssuer } from '@munsonlabs/tokengate/standin'
import { createClient } from '@curlytail/sdk/client'
import { serverHeaders } from '@curlytail/sdk/login'

afterEach(() => vi.unstubAllGlobals())

describe('what a script sends a server behind its sign-in', () => {
  it('is nothing when the environment says nothing', async () => {
    expect(await serverHeaders({})).toEqual({})
  })

  it('is a bearer token from CURLYTAIL_TOKEN', async () => {
    expect(await serverHeaders({ CURLYTAIL_TOKEN: 's3cret' })).toEqual({ Authorization: 'Bearer s3cret' })
  })

  it('is the password from CURLYTAIL_PASSWORD, as the browser’s login box sends it', async () => {
    const { Authorization } = await serverHeaders({ CURLYTAIL_PASSWORD: 'a long one: with a colon' })
    expect(Authorization).toMatch(/^Basic /)
    expect(atob(Authorization!.slice('Basic '.length))).toBe('curlytail:a long one: with a colon')
  })

  it('is an Access service token when both its halves are set, and nothing with one', async () => {
    expect(await serverHeaders({ CF_ACCESS_CLIENT_ID: 'id', CF_ACCESS_CLIENT_SECRET: 'secret' })).toEqual({
      'CF-Access-Client-Id': 'id',
      'CF-Access-Client-Secret': 'secret',
    })
    expect(await serverHeaders({ CF_ACCESS_CLIENT_ID: 'id' })).toEqual({})
  })

  it('refuses a token and a password together, as a server is locked with one', async () => {
    await expect(serverHeaders({ CURLYTAIL_TOKEN: 't', CURLYTAIL_PASSWORD: 'p' })).rejects.toThrow(
      '[curlytail] Set CURLYTAIL_TOKEN or CURLYTAIL_PASSWORD, not both: a server is locked with one.',
    )
  })

  it('reads the process’s own environment when it’s given none', async () => {
    process.env.CURLYTAIL_TOKEN = 'from-the-environment'
    try {
      expect(await serverHeaders()).toEqual({ Authorization: 'Bearer from-the-environment' })
    } finally {
      delete process.env.CURLYTAIL_TOKEN
    }
  })
})

describe('a token by client credentials, from the same provider people sign in with', () => {
  let issuer: StandInIssuer
  let env: Record<string, string>

  beforeEach(async () => {
    // A secret of each test's own, so no token is kept from one test to the next.
    const secret = crypto.randomUUID()
    issuer = await standInIssuer()
    issuer.client('pipeline', secret, { expiresIn: 3600 })
    vi.stubGlobal('fetch', issuer.fetch)
    env = {
      CURLYTAIL_OIDC_ISSUER: issuer.issuer,
      CURLYTAIL_CLIENT_ID: 'pipeline',
      CURLYTAIL_CLIENT_SECRET: secret,
      CURLYTAIL_OIDC_AUDIENCE: 'https://api.example.com',
    }
  })

  const claimsOf = (authorization = '') => JSON.parse(atob(authorization.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/')))

  it('is a bearer token the provider gives the client, for the API', async () => {
    const { Authorization } = await serverHeaders(env)
    expect(Authorization).toMatch(/^Bearer /)
    expect(claimsOf(Authorization)).toMatchObject({ client_id: 'pipeline', aud: 'https://api.example.com', iss: issuer.issuer })
  })

  it('is kept until it’s nearly out, so a client asking with every request asks the provider once', async () => {
    const client = createClient({ base: 'https://studio.example.com', headers: () => serverHeaders(env) })
    const sent: string[] = []
    vi.stubGlobal('fetch', async (input: string, init: RequestInit) => {
      if (input.startsWith(issuer.issuer)) return issuer.fetch(input, init)
      sent.push((init.headers as Record<string, string>).Authorization!)
      return Response.json({ settings: {} })
    })
    await client.settings()
    await client.settings()
    expect(sent).toHaveLength(2)
    expect(sent[0]).toBe(sent[1])
    expect(issuer.asked.filter((asked) => asked === 'POST /token')).toHaveLength(1)
  })

  it('says why, as the server would, when the provider gives none', async () => {
    await expect(serverHeaders({ ...env, CURLYTAIL_CLIENT_SECRET: 'wrong' })).rejects.toMatchObject({
      status: 401,
      message: `Couldn’t sign in by client credentials: ${issuer.issuer} gave no token for client pipeline: No such client, or not its secret.`,
    })
  })

  it('says what’s missing when the issuer is set without the client’s id and secret, and refuses a token beside it', async () => {
    await expect(serverHeaders({ CURLYTAIL_OIDC_ISSUER: issuer.issuer })).rejects.toThrow('Set CURLYTAIL_CLIENT_ID and CURLYTAIL_CLIENT_SECRET')
    await expect(serverHeaders({ ...env, CURLYTAIL_TOKEN: 't' })).rejects.toThrow(
      '[curlytail] Set CURLYTAIL_TOKEN or CURLYTAIL_OIDC_ISSUER, not both',
    )
  })
})
