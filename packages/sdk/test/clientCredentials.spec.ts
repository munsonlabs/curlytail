// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { clientCredentials } from '@curlytail/sdk/oidc'
import { type StandInIssuer, standInIssuer } from '@curlytail/sdk/oidc/standin'

let issuer: StandInIssuer

beforeEach(async () => {
  issuer = await standInIssuer()
  issuer.client('pipeline', 'a-test-secret')
})

const credentials = (more: Partial<Parameters<typeof clientCredentials>[0]> = {}) =>
  clientCredentials({ issuer: issuer.issuer, clientId: 'pipeline', clientSecret: 'a-test-secret', fetch: issuer.fetch, ...more })

const claimsOf = (token = '') => JSON.parse(atob(token.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/')))

describe('a token by client credentials', () => {
  it('is asked of the issuer’s token endpoint, found through its configuration, for the audience as a resource', async () => {
    const { token } = await credentials({ audience: 'https://api.example.com' })()
    expect(claimsOf(token)).toMatchObject({ sub: 'pipeline', aud: 'https://api.example.com', iss: issuer.issuer })
    expect(issuer.asked).toEqual(['GET /.well-known/openid-configuration', 'POST /token'])
  })

  it('is kept until it’s nearly out, then asked for again', async () => {
    issuer.client('pipeline', 'a-test-secret', { expiresIn: 90 })
    const longLived = credentials()
    const first = await longLived()
    expect(await longLived()).toEqual(first)
    expect(issuer.asked.filter((asked) => asked === 'POST /token')).toHaveLength(1)

    issuer.client('pipeline', 'a-test-secret', { expiresIn: 30 })
    const nearlyOut = credentials()
    await nearlyOut()
    await nearlyOut()
    expect(issuer.asked.filter((asked) => asked === 'POST /token')).toHaveLength(3)
  })

  it('asks once for two wanting it at the same moment', async () => {
    const token = credentials()
    await Promise.all([token(), token()])
    expect(issuer.asked.filter((asked) => asked === 'POST /token')).toHaveLength(1)
  })

  it('sends its secret in the form to an issuer that takes it only there', async () => {
    const formOnly = await standInIssuer({ tokenAuthMethods: ['client_secret_post'] })
    formOnly.client('pipeline', 'a-test-secret')
    const { token } = await clientCredentials({
      issuer: formOnly.issuer,
      clientId: 'pipeline',
      clientSecret: 'a-test-secret',
      fetch: formOnly.fetch,
    })()
    expect(claimsOf(token).sub).toBe('pipeline')
  })

  it('says why when the issuer gives none', async () => {
    expect(await credentials({ clientSecret: 'wrong' })()).toEqual({
      problem: `${issuer.issuer} gave no token for client pipeline: No such client, or not its secret.`,
    })
  })

  it('throws for credentials made without an issuer, a client or its secret', () => {
    expect(() => credentials({ clientSecret: '' })).toThrow('[curlytail] clientCredentials needs an issuer, a clientId and a clientSecret.')
  })
})
