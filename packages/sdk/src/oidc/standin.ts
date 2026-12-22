import { type JWTPayload, SignJWT, base64url, exportJWK, generateKeyPair } from 'jose'
import type { Fetch } from './discover'
import { signInPage } from './signInPage'

export interface StandInOptions {
  issuer?: string
  // How the token endpoint takes a client's secret, as the configuration says.
  tokenAuthMethods?: string[]
  // What answers any other address.
  otherwise?: Fetch
}

export interface Signing {
  issuer?: string
  // Seconds from now; less than 0 has it run out already.
  expiresIn?: number
  // A key the issuer never published, under its own key's id or another.
  stranger?: boolean
  keyId?: string
}

interface Client {
  secret: string
  claims: JWTPayload
  expiresIn: number
}

interface Approval {
  clientId: string
  redirectUri: string
  challenge: string
  nonce?: string
  resource?: string
  claims: JWTPayload
  expiresIn: number
}

const KEY_ID = 'stand-in'

// Any page may read it, as a single-page app's sign-in asks it from its own address.
const OPEN_TO_ANY_PAGE = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type' }

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store', ...OPEN_TO_ANY_PAGE } })

const sentTo = (address: string) => new Response(null, { status: 302, headers: { location: address } })

const randomId = () => base64url.encode(crypto.getRandomValues(new Uint8Array(16)))

async function challengeOf(verifier: string): Promise<string> {
  return base64url.encode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))
}

function clientOf(request: Request, form: URLSearchParams): { id: string; secret: string } {
  const [scheme, encoded] = (request.headers.get('authorization') ?? '').split(' ')
  if (scheme?.toLowerCase() !== 'basic' || !encoded) return { id: form.get('client_id') ?? '', secret: form.get('client_secret') ?? '' }
  const [id = '', secret = ''] = atob(encoded).split(':').map(decodeURIComponent)
  return { id, secret }
}

/**
 * An OIDC issuer in memory, for tests: its configuration, keys, token endpoint and sign-in page answered by `fetch`,
 * nothing sent over a network unless a server answers with it. Its tokens are signed with a key it makes as it starts.
 */
export async function standInIssuer({ issuer = 'https://issuer.example.com', tokenAuthMethods, otherwise }: StandInOptions = {}) {
  const own = await generateKeyPair('RS256', { extractable: true })
  const stranger = await generateKeyPair('RS256')
  const publicKey = { ...(await exportJWK(own.publicKey)), kid: KEY_ID, alg: 'RS256', use: 'sig' }
  const clients = new Map<string, Client>()
  const approvals = new Map<string, Approval>()
  const refreshes = new Map<string, Approval>()
  const asked: string[] = []

  async function sign(claims: JWTPayload = {}, { issuer: from = issuer, expiresIn = 3600, stranger: forged, keyId = KEY_ID }: Signing = {}) {
    const now = Math.floor(Date.now() / 1000)
    return new SignJWT({ iat: now, ...claims })
      .setProtectedHeader({ alg: 'RS256', kid: keyId, typ: 'JWT' })
      .setIssuer(from)
      .setExpirationTime(now + expiresIn)
      .sign(forged ? stranger.privateKey : own.privateKey)
  }

  const client = (id: string, secret: string, { claims = {}, expiresIn = 3600 }: { claims?: JWTPayload; expiresIn?: number } = {}) =>
    void clients.set(id, { secret, claims, expiresIn })

  // The provider's sign-in page, the person signed in as `claims`: where it sends the browser back, with a code.
  function approve(authorizeAddress: string, claims: JWTPayload, { expiresIn = 3600 }: { expiresIn?: number } = {}): string {
    const asking = new URL(authorizeAddress).searchParams
    const code = randomId()
    const redirectUri = asking.get('redirect_uri') ?? ''
    const nonce = asking.get('nonce') ?? undefined
    const resource = asking.get('resource') ?? undefined
    approvals.set(code, {
      clientId: asking.get('client_id') ?? '',
      redirectUri,
      challenge: asking.get('code_challenge') ?? '',
      nonce,
      resource,
      // Every person the provider signs in has its own id, as an ID token must name one.
      claims: { sub: randomId(), ...claims },
      expiresIn,
    })
    const back = new URL(redirectUri)
    back.searchParams.set('code', code)
    back.searchParams.set('state', asking.get('state') ?? '')
    return back.href
  }

  async function signedIn(approval: Approval) {
    const refreshToken = randomId()
    refreshes.set(refreshToken, approval)
    const access = { ...approval.claims, client_id: approval.clientId, aud: approval.resource ?? approval.clientId }
    return json({
      access_token: await sign(access, { expiresIn: approval.expiresIn }),
      id_token: await sign({ ...approval.claims, aud: approval.clientId, ...(approval.nonce && { nonce: approval.nonce }) }),
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: approval.expiresIn,
      scope: 'openid email offline_access',
    })
  }

  async function token(request: Request): Promise<Response> {
    const form = new URLSearchParams(await request.text())
    const grant = form.get('grant_type')
    if (grant === 'client_credentials') {
      const { id, secret } = clientOf(request, form)
      const known = clients.get(id)
      if (!known || known.secret !== secret) return json({ error: 'invalid_client', error_description: 'No such client, or not its secret' }, 401)
      const resource = form.get('resource')
      const claims = { sub: id, client_id: id, ...(resource && { aud: resource }), ...known.claims }
      return json({ access_token: await sign(claims, { expiresIn: known.expiresIn }), token_type: 'Bearer', expires_in: known.expiresIn })
    }
    if (grant === 'authorization_code') {
      const approval = approvals.get(form.get('code') ?? '')
      approvals.delete(form.get('code') ?? '')
      const proven = approval && (await challengeOf(form.get('code_verifier') ?? '')) === approval.challenge
      if (!approval || !proven || form.get('redirect_uri') !== approval.redirectUri) return json({ error: 'invalid_grant' }, 400)
      return signedIn(approval)
    }
    if (grant === 'refresh_token') {
      const approval = refreshes.get(form.get('refresh_token') ?? '')
      return approval ? signedIn(approval) : json({ error: 'invalid_grant' }, 400)
    }
    return json({ error: 'unsupported_grant_type' }, 400)
  }

  // Its sign-in page, answered with the email typed in: back where the authorize address said, with a code.
  async function authorize(request: Request): Promise<Response> {
    if (request.method !== 'POST') return signInPage(request.url, issuer)
    const form = new URLSearchParams(await request.text())
    const email = form.get('email')?.trim()
    const asking = form.get('asking') ?? ''
    if (!email || !asking.startsWith(`${issuer}/authorize`)) return signInPage(asking || request.url, issuer)
    return sentTo(approve(asking, { email, email_verified: true }))
  }

  // Signed out, back where the page asked, or to its sign-in page.
  function logout(request: Request): Response {
    const back = new URL(request.url).searchParams.get('post_logout_redirect_uri')
    return sentTo(back ?? `${issuer}/authorize`)
  }

  const configuration = {
    issuer,
    jwks_uri: `${issuer}/jwks`,
    authorization_endpoint: `${issuer}/authorize`,
    token_endpoint: `${issuer}/token`,
    end_session_endpoint: `${issuer}/logout`,
    ...(tokenAuthMethods && { token_endpoint_auth_methods_supported: tokenAuthMethods }),
  }

  const fetch: Fetch = async (input, init) => {
    const request = new Request(input, init)
    const { pathname } = new URL(request.url)
    if (!request.url.startsWith(`${issuer}/`)) return otherwise ? otherwise(input, init) : json({ error: 'not_found' }, 404)
    asked.push(`${request.method} ${pathname}`)
    if (request.url === `${issuer}/.well-known/openid-configuration`) return json(configuration)
    if (request.url === configuration.jwks_uri) return json({ keys: [publicKey] })
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: OPEN_TO_ANY_PAGE })
    if (request.url === configuration.token_endpoint && request.method === 'POST') return token(request)
    if (pathname === new URL(configuration.authorization_endpoint).pathname) return authorize(request)
    if (pathname === new URL(configuration.end_session_endpoint).pathname) return logout(request)
    return json({ error: 'not_found' }, 404)
  }

  return { issuer, fetch, sign, client, approve, asked }
}

export type StandInIssuer = Awaited<ReturnType<typeof standInIssuer>>
