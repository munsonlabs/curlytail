// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { tokenChecker } from '@curlytail/sdk/oidc'
import { type StandInIssuer, standInIssuer } from '@curlytail/sdk/oidc/standin'

let issuer: StandInIssuer

beforeEach(async () => {
  issuer = await standInIssuer()
})

const forTheApi = () => tokenChecker({ issuer: issuer.issuer, audience: 'https://api.example.com', fetch: issuer.fetch })

describe('a token checked against its issuer', () => {
  it('is let in when its issuer signed it, for this audience, and it hasn’t run out, answering its claims', async () => {
    const token = await issuer.sign({ sub: 'u-1', email: 'sam@example.com', aud: 'https://api.example.com' })
    const checked = await forTheApi()(token)
    expect(checked.problem).toBeUndefined()
    expect(checked.claims).toMatchObject({ email: 'sam@example.com', iss: issuer.issuer })
  })

  it('finds the issuer’s keys through its configuration once, and keeps them', async () => {
    const check = forTheApi()
    for (const email of ['sam@example.com', 'kit@example.com']) await check(await issuer.sign({ email, aud: 'https://api.example.com' }))
    expect(issuer.asked).toEqual(['GET /.well-known/openid-configuration', 'GET /jwks'])
  })

  it('refuses one from another issuer, saying so', async () => {
    const token = await issuer.sign({ aud: 'https://api.example.com' }, { issuer: 'https://elsewhere.example.com' })
    expect(await forTheApi()(token)).toEqual({ problem: 'The token is from another issuer.' })
  })

  it('refuses one for another audience', async () => {
    const token = await issuer.sign({ aud: 'https://other-api.example.com' })
    expect(await forTheApi()(token)).toEqual({ problem: 'The token is for another audience.' })
  })

  it('lets in one for an address under its audience, as a provider names one by the resource asked for, but not a look-alike', async () => {
    const forNews = await issuer.sign({ aud: ['https://api.example.com/mcp/news'] })
    const lookAlike = await issuer.sign({ aud: 'https://api.example.com.example.net/mcp' })
    expect((await forTheApi()(forNews)).claims?.aud).toEqual(['https://api.example.com/mcp/news'])
    expect(await forTheApi()(lookAlike)).toEqual({ problem: 'The token is for another audience.' })
  })

  it('refuses one signed by a key that isn’t the issuer’s, under its key’s name or another', async () => {
    const forged = await issuer.sign({ aud: 'https://api.example.com' }, { stranger: true })
    const unknown = await issuer.sign({ aud: 'https://api.example.com' }, { stranger: true, keyId: 'someone-else' })
    expect(await forTheApi()(forged)).toEqual({ problem: "The token's signature isn't its issuer's." })
    expect(await forTheApi()(unknown)).toEqual({ problem: "None of the issuer's keys signed the token." })
  })

  it('refuses one that has run out, beyond a minute’s difference in clocks', async () => {
    const lately = await issuer.sign({ aud: 'https://api.example.com' }, { expiresIn: -30 })
    const long = await issuer.sign({ aud: 'https://api.example.com' }, { expiresIn: -120 })
    expect((await forTheApi()(lately)).problem).toBeUndefined()
    expect(await forTheApi()(long)).toEqual({ problem: 'The token has run out.' })
  })

  it('refuses what isn’t a token, and nothing at all', async () => {
    expect(await forTheApi()('not-a-token')).toEqual({ problem: "That isn't a token: a JWT is three parts joined by dots." })
    expect(await forTheApi()('')).toEqual({ problem: 'No token was sent.' })
  })

  it('takes, from a provider whose tokens carry no audience, one given to its client', async () => {
    const check = tokenChecker({ issuer: issuer.issuer, clientId: 'studio', fetch: issuer.fetch })
    expect((await check(await issuer.sign({ client_id: 'studio' }))).problem).toBeUndefined()
    expect((await check(await issuer.sign({ azp: 'studio' }))).problem).toBeUndefined()
    expect(await check(await issuer.sign({ client_id: 'another' }))).toEqual({ problem: 'The token was given to another client.' })
  })

  it('says when the issuer can’t be read, as the issuer’s problem and not the token’s, and reads it again on the next token', async () => {
    let down = true
    const flaky = async (input: string | URL | Request, init?: RequestInit) => (down ? new Response('', { status: 503 }) : issuer.fetch(input, init))
    const check = tokenChecker({ issuer: issuer.issuer, audience: 'https://api.example.com', fetch: flaky })
    const token = await issuer.sign({ aud: 'https://api.example.com' })
    expect(await check(token)).toEqual({
      problem: `The issuer's configuration, ${issuer.issuer}/.well-known/openid-configuration, answered 503.`,
      issuerFailed: true,
    })
    down = false
    expect((await check(token)).problem).toBeUndefined()
  })

  it('says when the issuer’s keys can’t be read, as the issuer’s problem', async () => {
    const keysDown = async (input: string | URL | Request, init?: RequestInit) =>
      (input instanceof Request ? input.url : input.toString()).endsWith('/jwks') ? new Response('', { status: 500 }) : issuer.fetch(input, init)
    const check = tokenChecker({ issuer: issuer.issuer, audience: 'https://api.example.com', fetch: keysDown })
    expect(await check(await issuer.sign({ aud: 'https://api.example.com' }))).toEqual({
      problem: "The issuer's keys couldn't be read.",
      issuerFailed: true,
    })
  })

  it('refuses a configuration naming another issuer than the one asked of', async () => {
    const elsewhere = await standInIssuer({ issuer: 'https://elsewhere.example.com' })
    const answeredByAnother = (input: string | URL | Request) =>
      elsewhere.fetch((input instanceof Request ? input.url : input.toString()).replace(issuer.issuer, elsewhere.issuer))
    const check = tokenChecker({ issuer: issuer.issuer, audience: 'https://api.example.com', fetch: answeredByAnother })
    expect((await check(await issuer.sign({ aud: 'https://api.example.com' }))).problem).toMatch(/is https:\/\/elsewhere\.example\.com's, not/)
  })

  it('refuses a configuration whose keys aren’t at an address', async () => {
    const keysNowhere = async (input: string | URL | Request, init?: RequestInit) => {
      const answer = await issuer.fetch(input, init)
      return (input instanceof Request ? input.url : input.toString()).endsWith('/openid-configuration')
        ? Response.json({ ...(await answer.json()), jwks_uri: '/jwks' })
        : answer
    }
    const check = tokenChecker({ issuer: issuer.issuer, audience: 'https://api.example.com', fetch: keysNowhere })
    expect((await check(await issuer.sign({ aud: 'https://api.example.com' }))).problem).toMatch(/names no issuer or keys\.$/)
  })

  it('refuses an issuer, or keys, over plain http to a public host, and takes plain http on this machine', async () => {
    const overHttp = await standInIssuer({ issuer: 'http://issuer.example.com' })
    const check = tokenChecker({ issuer: overHttp.issuer, audience: 'https://api.example.com', fetch: overHttp.fetch })
    expect((await check(await overHttp.sign({ aud: 'https://api.example.com' }))).problem).toBe(
      'The issuer http://issuer.example.com is plain http: its keys are read only over https, or from this machine or its network.',
    )
    expect(overHttp.asked).toEqual([])

    const keysOverHttp = async (input: string | URL | Request, init?: RequestInit) => {
      const answer = await issuer.fetch(input, init)
      return (input instanceof Request ? input.url : input.toString()).endsWith('/openid-configuration')
        ? Response.json({ ...(await answer.json()), jwks_uri: 'http://keys.example.com/jwks' })
        : answer
    }
    const checkKeys = tokenChecker({ issuer: issuer.issuer, audience: 'https://api.example.com', fetch: keysOverHttp })
    expect((await checkKeys(await issuer.sign({ aud: 'https://api.example.com' }))).problem).toMatch(
      /names http:\/\/keys\.example\.com\/jwks, plain http: keys and tokens go only over https/,
    )

    const local = await standInIssuer({ issuer: 'http://localhost:4010' })
    const checkLocal = tokenChecker({ issuer: local.issuer, audience: 'https://api.example.com', fetch: local.fetch })
    expect((await checkLocal(await local.sign({ aud: 'https://api.example.com' }))).problem).toBeUndefined()
  })

  it('throws for a checker made without an issuer, or with neither an audience nor a client', () => {
    expect(() => tokenChecker({ issuer: '', audience: 'x' })).toThrow('[curlytail] tokenChecker needs the issuer')
    expect(() => tokenChecker({ issuer: issuer.issuer })).toThrow('[curlytail] tokenChecker needs an audience')
  })
})
