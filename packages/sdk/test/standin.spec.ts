// @vitest-environment node
import { base64url } from 'jose'
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { tokenChecker } from '@curlytail/sdk/oidc'
import { type StandInIssuer, standInIssuer } from '@curlytail/sdk/oidc/standin'

let issuer: StandInIssuer

beforeEach(async () => {
  issuer = await standInIssuer({ issuer: 'https://auth.example.com/stand-in' })
})

const VERIFIER = 'a-verifier-long-enough-for-pkce-to-take-it-0123456789'

async function challenge(): Promise<string> {
  return base64url.encode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(VERIFIER))))
}

async function authorizeAddress(): Promise<string> {
  const address = new URL(`${issuer.issuer}/authorize`)
  const asking = { client_id: 'newsroom', redirect_uri: 'https://app.example.com/signed-in', state: 's-1', code_challenge: await challenge() }
  for (const [name, value] of Object.entries({ ...asking, resource: 'https://api.example.com' })) address.searchParams.set(name, value)
  return address.href
}

const typed = (fields: Record<string, string>) => ({ method: 'POST', body: new URLSearchParams(fields).toString() })

describe('the stand-in’s sign-in page', () => {
  it('asks for an email, then sends the browser back with a code its token endpoint takes for a token for that email', async () => {
    const asking = await authorizeAddress()
    const page = await issuer.fetch(asking)
    expect(page.headers.get('content-type')).toMatch(/^text\/html/)
    expect(await page.text()).toContain('name="email"')

    const signedIn = await issuer.fetch(`${issuer.issuer}/authorize`, typed({ email: 'sam@example.com', asking }))
    const back = new URL(signedIn.headers.get('location') ?? '')
    expect([signedIn.status, back.origin + back.pathname, back.searchParams.get('state')]).toEqual([302, 'https://app.example.com/signed-in', 's-1'])

    const exchange = {
      grant_type: 'authorization_code',
      code: back.searchParams.get('code') ?? '',
      code_verifier: VERIFIER,
      redirect_uri: 'https://app.example.com/signed-in',
    }
    const { access_token: token } = (await (await issuer.fetch(`${issuer.issuer}/token`, typed(exchange))).json()) as { access_token: string }
    const check = tokenChecker({ issuer: issuer.issuer, audience: 'https://api.example.com', fetch: issuer.fetch })
    expect((await check(token)).claims).toMatchObject({ email: 'sam@example.com', email_verified: true })
  })

  it('asks again when no email is typed', async () => {
    const answer = await issuer.fetch(`${issuer.issuer}/authorize`, typed({ email: ' ', asking: await authorizeAddress() }))
    expect([answer.status, answer.headers.get('location')]).toEqual([200, null])
  })

  it('signs out back to the page that asked', async () => {
    const answer = await issuer.fetch(`${issuer.issuer}/logout?post_logout_redirect_uri=${encodeURIComponent('https://app.example.com/')}`)
    expect([answer.status, answer.headers.get('location')]).toEqual([302, 'https://app.example.com/'])
  })

  it('answers a page on another address, as a single-page app’s sign-in asks from its own', async () => {
    const configuration = await issuer.fetch(`${issuer.issuer}/.well-known/openid-configuration`)
    const preflight = await issuer.fetch(`${issuer.issuer}/token`, { method: 'OPTIONS' })
    expect([configuration.headers.get('access-control-allow-origin'), preflight.status]).toEqual(['*', 204])
  })
})
