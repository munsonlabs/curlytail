import { decodeJwt } from 'jose'
import { type Fetch, ISSUER_TIMEOUT_MS, currentFetch, keptDiscovery } from './discover'

export interface ClientCredentialsOptions {
  issuer: string
  clientId: string
  clientSecret: string
  // The API the token is for, sent as `audienceParameter` (RFC 8707's `resource` unless told otherwise).
  audience?: string
  audienceParameter?: string
  scope?: string
  fetch?: Fetch
}

// A token is given up this long before it runs out, so a request made with it never arrives after it has.
const GIVEN_UP_EARLY_BY = 60_000

export type Fetched = { token: string; problem?: undefined } | { problem: string; token?: undefined }

interface TokenAnswer {
  access_token?: unknown
  expires_in?: unknown
  error?: unknown
  error_description?: unknown
}

// The token's own `exp` when the issuer didn't say how long it lasts.
function runsOutAt(answer: TokenAnswer, token: string): number {
  if (typeof answer.expires_in === 'number') return Date.now() + answer.expires_in * 1000
  try {
    const { exp } = decodeJwt(token)
    return typeof exp === 'number' ? exp * 1000 : 0
  } catch {
    return 0
  }
}

// RFC 6749 asks for each to be form-encoded before they're joined.
const basicCredentials = (id: string, secret: string) => `Basic ${btoa(`${encodeURIComponent(id)}:${encodeURIComponent(secret)}`)}`

// The issuer's own word on how it takes a client's secret; with none, the standard's default, in the header.
const sendsInHeader = (methods?: string[]) => !methods?.length || methods.includes('client_secret_basic') || !methods.includes('client_secret_post')

export function clientCredentials({
  issuer,
  clientId,
  clientSecret,
  audience,
  audienceParameter = 'resource',
  scope,
  fetch = currentFetch,
}: ClientCredentialsOptions): () => Promise<Fetched> {
  if (!issuer || !clientId || !clientSecret) throw new Error('[curlytail] clientCredentials needs an issuer, a clientId and a clientSecret.')
  const configuration = keptDiscovery(issuer, fetch)
  let kept: { token: string; until: number } | undefined
  let asking: Promise<Fetched> | undefined

  async function ask(): Promise<Fetched> {
    const found = await configuration()
    if (!found.configuration) return { problem: found.problem }
    const endpoint = found.configuration.token_endpoint
    if (!endpoint) return { problem: `${issuer}'s configuration names no token endpoint.` }
    const inHeader = sendsInHeader(found.configuration.token_endpoint_auth_methods_supported)
    const form = new URLSearchParams({ grant_type: 'client_credentials' })
    if (scope) form.set('scope', scope)
    if (audience) form.set(audienceParameter, audience)
    const headers: Record<string, string> = { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' }
    if (inHeader) headers.authorization = basicCredentials(clientId, clientSecret)
    else {
      form.set('client_id', clientId)
      form.set('client_secret', clientSecret)
    }
    const signal = AbortSignal.timeout(ISSUER_TIMEOUT_MS)
    const answer = await fetch(endpoint, { method: 'POST', headers, body: form, signal }).catch(() => undefined)
    if (!answer) return { problem: `${endpoint} didn't answer.` }
    const body = (await answer.json().catch(() => ({}))) as TokenAnswer
    if (!answer.ok || typeof body.access_token !== 'string') {
      const said =
        typeof body.error_description === 'string' ? body.error_description : typeof body.error === 'string' ? body.error : `${answer.status}`
      return { problem: `${issuer} gave no token for client ${clientId}: ${said}.` }
    }
    kept = { token: body.access_token, until: runsOutAt(body, body.access_token) - GIVEN_UP_EARLY_BY }
    return { token: body.access_token }
  }

  return () => {
    if (kept && Date.now() < kept.until) return Promise.resolve({ token: kept.token })
    asking ??= ask().finally(() => (asking = undefined))
    return asking
  }
}
