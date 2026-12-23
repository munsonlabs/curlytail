import { type JWTPayload, createRemoteJWKSet, customFetch, errors, jwtVerify } from 'jose'
import { type Fetch, currentFetch, keptDiscovery } from './discover'

export interface TokenCheckerOptions {
  issuer: string
  // What the token must be for (its `aud`), or an address under it; or, from a provider whose tokens carry none, the
  // client it was given to.
  audience?: string
  clientId?: string
  fetch?: Fetch
}

export type Checked =
  | { claims: JWTPayload; problem?: undefined; issuerFailed?: undefined }
  // `issuerFailed` when the problem is the issuer's and not the token's: its configuration or keys couldn't be read.
  | { problem: string; claims?: undefined; issuerFailed?: true }

export type TokenChecker = (token: string) => Promise<Checked>

// Signed with a key pair only: a shared secret would be the issuer's to keep, never a setting here.
const ALGORITHMS = ['RS256', 'RS384', 'RS512', 'PS256', 'PS384', 'PS512', 'ES256', 'ES384', 'ES512', 'EdDSA', 'Ed25519']

// How far, in seconds, the issuer's clock and this one may differ.
const CLOCK_TOLERANCE = 60

const CLAIM_PROBLEMS: Record<string, string> = {
  iss: 'The token is from another issuer.',
  nbf: "The token isn't good yet.",
}

// What's wrong with the token; nothing when the error is the issuer's.
function tokenProblemOf(error: unknown): string | undefined {
  if (error instanceof errors.JWTExpired) return 'The token has run out.'
  if (error instanceof errors.JWTClaimValidationFailed) return CLAIM_PROBLEMS[error.claim] ?? `The token's ${error.claim} is wrong.`
  if (error instanceof errors.JWSSignatureVerificationFailed) return "The token's signature isn't its issuer's."
  if (error instanceof errors.JWKSNoMatchingKey) return "None of the issuer's keys signed the token."
  if (error instanceof errors.JOSEAlgNotAllowed || error instanceof errors.JOSENotSupported) return 'The token is signed in a way not taken here.'
  if (error instanceof errors.JWSInvalid || error instanceof errors.JWTInvalid) return "That isn't a token: a JWT is three parts joined by dots."
}

const givenTo = (claims: JWTPayload, clientId: string) => claims.client_id === clientId || claims.azp === clientId

// A provider may name a token's audience by the address it was asked for (RFC 8707's `resource`), `<api>/mcp/news`,
// so one under the audience is taken as for it too.
const isFor = (claims: JWTPayload, audience: string) =>
  [claims.aud ?? []].flat().some((aud) => aud === audience || aud.startsWith(`${audience.replace(/\/$/, '')}/`))

export function tokenChecker({ issuer, audience, clientId, fetch = currentFetch }: TokenCheckerOptions): TokenChecker {
  if (!issuer) throw new Error('[curlytail] tokenChecker needs the issuer its tokens come from.')
  if (!audience && !clientId) throw new Error('[curlytail] tokenChecker needs an audience, or the clientId of a provider whose tokens carry none.')
  const configuration = keptDiscovery(issuer, fetch)
  let keys: ReturnType<typeof createRemoteJWKSet> | undefined

  return async (token) => {
    if (!token) return { problem: 'No token was sent.' }
    const found = await configuration()
    if (!found.configuration) return { problem: found.problem, issuerFailed: true }
    keys ??= createRemoteJWKSet(new URL(found.configuration.jwks_uri), { [customFetch]: fetch })
    try {
      const { payload } = await jwtVerify(token, keys, {
        issuer: found.configuration.issuer,
        algorithms: ALGORITHMS,
        clockTolerance: CLOCK_TOLERANCE,
      })
      if (audience && !isFor(payload, audience)) return { problem: 'The token is for another audience.' }
      if (!audience && !givenTo(payload, clientId!)) return { problem: 'The token was given to another client.' }
      return { claims: payload }
    } catch (error) {
      const problem = tokenProblemOf(error)
      return problem ? { problem } : { problem: "The issuer's keys couldn't be read.", issuerFailed: true }
    }
  }
}
