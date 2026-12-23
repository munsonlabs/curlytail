import { type Fetch, type TokenChecker, tokenChecker } from '@curlytail/sdk/oidc'
import { ServerError } from '@curlytail/sdk/server'
import type { Who } from '../access/who'
import type { Auth, Env, SignedIn } from '../types/index'
import { type ListSetting, listIn } from './listSetting'
import { type OidcRoles, claimedList, rolesFor } from './roles'
import { type Setting, settingIn } from './setting'

export interface OidcAllow {
  emails?: ListSetting
  // An email's part after its `@`.
  domains?: ListSetting
  groups?: ListSetting
  // A token got by client credentials carries a client, not a person.
  clients?: ListSetting
}

export interface OidcOptions {
  issuer: Setting
  audience?: Setting
  // For a provider whose tokens carry no audience: the client the token must have been given to.
  clientId?: Setting
  allow?: OidcAllow
  // The claims an email and groups are read from.
  claims?: { email?: Setting; groups?: Setting }
  // `'true'` trusts an email a token doesn't say was verified, for a provider whose tokens never say; one it says wasn't
  // is never trusted. Shares and admins are matched on it.
  trustUnverifiedEmail?: Setting
  // The claim a person is known by wherever the studio records one: never the provider's own id, so what's recorded
  // reads the same after the provider is swapped.
  person?: Setting
  // What each is let do; with none, everyone is a publisher of every library.
  roles?: OidcRoles
  fetch?: Fetch
}

const bearerIn = (request: Request) => /^bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1] ?? ''

const clientIn = (claims: Record<string, unknown>) => [claims.client_id, claims.azp].find((id) => typeof id === 'string')?.toLowerCase() ?? ''

const emailTrusted = (claims: Record<string, unknown>, trustUnverified: boolean) =>
  claims.email_verified === true || (trustUnverified && claims.email_verified !== false)

// A verified email; a token with none, a script's by client credentials, carries its client instead.
function whoIn(claims: Record<string, unknown>, emailClaim: string, groupsClaim: string, trustUnverified: boolean): Who {
  const trusted = typeof claims[emailClaim] === 'string' && emailTrusted(claims, trustUnverified)
  const email = trusted ? (claims[emailClaim] as string).toLowerCase() : ''
  const client = clientIn(claims)
  const groups = claimedList(claims, groupsClaim)
  return { ...(email && { email }), groups, ...(!claims[emailClaim] && client && { client }) }
}

function allowedIn(who: Who, allow: OidcAllow, env: Env): boolean {
  const [emails, domains, groups, clients] = [allow.emails, allow.domains, allow.groups, allow.clients].map((list) => listIn(list, env))
  if (![emails, domains, groups, clients].some((list) => list.length)) return true
  const { email = '', client = '' } = who
  return (
    (!!email && (emails.includes(email) || domains.includes(email.slice(email.lastIndexOf('@') + 1)))) ||
    (who.groups ?? []).some((group) => groups.includes(group)) ||
    (!!client && clients.includes(client))
  )
}

// Answered 503, not refused, so a studio doesn't send its person to sign in again, and again, to a provider that's down.
function providerFailed(problem: string): ServerError {
  const said = `The sign-in provider failed: ${problem}`
  console.error('[curlytail-server]', said)
  return new ServerError(said, 503)
}

/**
 * Lets in a request carrying a bearer token from any standard OIDC provider: signed by `issuer`'s keys, for `audience`
 * (or given to `clientId`), in date, and, with `allow`, one of its emails, domains, groups or clients; known by its
 * `person` claim. Each a setting, so the provider is swapped without a change of code; unset, it lets nobody in.
 */
export function oidc({
  issuer,
  audience,
  clientId,
  allow = {},
  claims = {},
  trustUnverifiedEmail,
  person = 'email',
  roles = {},
  fetch,
}: OidcOptions): Auth {
  if (!issuer) throw new Error('[curlytail] oidc needs the issuer its tokens come from: oidc({ issuer, audience }).')
  if (!audience && !clientId)
    throw new Error('[curlytail] oidc needs an audience, or the clientId of a provider whose tokens carry none: oidc({ issuer, audience }).')
  const checkers = new Map<string, TokenChecker>()

  function checkerFor(env: Env): TokenChecker | undefined {
    const from = settingIn(issuer, env)
    const forAudience = audience && settingIn(audience, env)
    const forClient = clientId && settingIn(clientId, env)
    if (!from || (!forAudience && !forClient)) return undefined
    const key = JSON.stringify([from, forAudience, forClient])
    if (!checkers.has(key))
      checkers.set(key, tokenChecker({ issuer: from, audience: forAudience || undefined, clientId: forClient || undefined, fetch }))
    return checkers.get(key)
  }

  const auth: Auth = async (request, env) => {
    const check = checkerFor(env)
    const token = bearerIn(request)
    if (!check || !token) return false
    const checked = await check(token)
    if (checked.issuerFailed) throw providerFailed(checked.problem)
    if (!checked.claims) return false
    const emailClaim = settingIn(claims.email ?? 'email', env) || 'email'
    const groupsClaim = settingIn(claims.groups ?? 'groups', env) || 'groups'
    const trustUnverified = !!trustUnverifiedEmail && settingIn(trustUnverifiedEmail, env) === 'true'
    const who = whoIn(checked.claims, emailClaim, groupsClaim, trustUnverified)
    if (!allowedIn(who, allow, env)) return false
    const known = checked.claims[settingIn(person, env) || 'email']
    const signedIn: SignedIn = { ...who, ...rolesFor(roles, who, checked.claims, env) }
    return typeof known === 'string' ? { person: known.toLowerCase(), ...signedIn } : signedIn
  }
  const signInAt = (env: Env) => {
    const from = settingIn(issuer, env)
    return from ? { issuer: from } : undefined
  }
  return Object.assign(auth, { asksFor: 'Bearer realm="Curlytail studio"', signInAt })
}

// The settings a host reads from its environment, so a deployed studio's provider is its settings alone.
export const oidcFromEnv = (fetch?: Fetch): Auth =>
  oidc({
    issuer: (env) => env.OIDC_ISSUER,
    audience: (env) => env.OIDC_AUDIENCE,
    clientId: (env) => env.OIDC_CLIENT_ID,
    claims: { email: (env) => env.OIDC_EMAIL_CLAIM, groups: (env) => env.OIDC_GROUPS_CLAIM },
    trustUnverifiedEmail: (env) => env.OIDC_TRUST_UNVERIFIED_EMAIL,
    person: (env) => env.OIDC_PERSON_CLAIM,
    roles: {
      claim: (env) => env.OIDC_ROLE_CLAIM,
      admins: (env) => env.OIDC_ADMINS,
    },
    allow: {
      emails: (env) => env.OIDC_ALLOW_EMAILS,
      domains: (env) => env.OIDC_ALLOW_DOMAINS,
      groups: (env) => env.OIDC_ALLOW_GROUPS,
      clients: (env) => env.OIDC_ALLOW_CLIENTS,
    },
    fetch,
  })
