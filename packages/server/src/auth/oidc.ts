import { type Fetch, type TokenChecker, tokenChecker } from '@munsonlabs/tokengate'
import type { Auth, Settings } from '../types/index'
import { type Setting, settingIn } from './setting'

// A list is its items, or a setting of them separated by commas.
export type ListSetting = string[] | Setting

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
  // The claim a person is known by wherever the studio records one: never the provider's own id, so what's recorded
  // reads the same after the provider is swapped.
  person?: Setting
  fetch?: Fetch
}

const listIn = (list: ListSetting | undefined, env: Settings): string[] =>
  (Array.isArray(list) ? list : (settingIn(list ?? '', env) ?? '').split(',')).map((item) => item.trim().toLowerCase()).filter(Boolean)

const asList = (value: unknown): string[] => [value].flat().filter((item): item is string => typeof item === 'string')

const bearerIn = (request: Request) => /^bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1] ?? ''

function allowedIn(claims: Record<string, unknown>, allow: OidcAllow, env: Settings, emailClaim: string, groupsClaim: string): boolean {
  const [emails, domains, groups, clients] = [allow.emails, allow.domains, allow.groups, allow.clients].map((list) => listIn(list, env))
  if (![emails, domains, groups, clients].some((list) => list.length)) return true
  const email = typeof claims[emailClaim] === 'string' && claims.email_verified !== false ? (claims[emailClaim] as string).toLowerCase() : ''
  const client = [claims.client_id, claims.azp].find((id) => typeof id === 'string')?.toLowerCase() ?? ''
  return (
    (!!email && (emails.includes(email) || domains.includes(email.slice(email.lastIndexOf('@') + 1)))) ||
    asList(claims[groupsClaim]).some((group) => groups.includes(group.toLowerCase())) ||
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
// Read as it's asked, so whatever `fetch` is then (a test's stand-in, say) is the one used.
const currentFetch: Fetch = (input, init) => globalThis.fetch(input, init)

export function oidc({ issuer, audience, clientId, allow = {}, claims = {}, person = 'email', fetch = currentFetch }: OidcOptions): Auth {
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

  const signedIn: Auth = async (request, env) => {
    const check = checkerFor(env)
    const token = bearerIn(request)
    if (!check || !token) return false
    const checked = await check(token)
    const emailClaim = settingIn(claims.email ?? 'email', env) || 'email'
    const groupsClaim = settingIn(claims.groups ?? 'groups', env) || 'groups'
    if (!checked.claims || !allowedIn(checked.claims, allow, env, emailClaim, groupsClaim)) return false
    const known = checked.claims[settingIn(person, env) || 'email']
    return typeof known === 'string' ? { person: known.toLowerCase() } : {}
  }
  return Object.assign(signedIn, { asksFor: 'Bearer realm="Curlytail studio"' })
}

// The settings a host reads from its environment, so a deployed studio's provider is its settings alone.
export const oidcFromEnv = (fetch?: Fetch): Auth =>
  oidc({
    issuer: (env) => env.OIDC_ISSUER,
    audience: (env) => env.OIDC_AUDIENCE,
    clientId: (env) => env.OIDC_CLIENT_ID,
    claims: { email: (env) => env.OIDC_EMAIL_CLAIM, groups: (env) => env.OIDC_GROUPS_CLAIM },
    person: (env) => env.OIDC_PERSON_CLAIM,
    allow: {
      emails: (env) => env.OIDC_ALLOW_EMAILS,
      domains: (env) => env.OIDC_ALLOW_DOMAINS,
      groups: (env) => env.OIDC_ALLOW_GROUPS,
      clients: (env) => env.OIDC_ALLOW_CLIENTS,
    },
    fetch,
  })
