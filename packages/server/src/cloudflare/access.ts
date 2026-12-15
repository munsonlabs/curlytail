import type { Auth, Settings } from '../types/index'

// Checked here as well as by Access in front, so Access set up wrong still leaves the studio locked.

const RS256 = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }

// Access rotates its keys every few weeks.
const KEYS_KEPT_FOR_MS = 60 * 60 * 1000

// A token naming an unknown key reads the keys again, but not more often than this, so forged tokens can't hammer the team.
const UNKNOWN_KEY_RETRY_MS = 60 * 1000

const CLOCK_LEEWAY_S = 60

interface Token {
  header: { alg?: string; kid?: string }
  claims: { iss?: string; aud?: string | string[]; exp?: number; nbf?: number }
  signed: Uint8Array<ArrayBuffer>
  signature: Uint8Array<ArrayBuffer>
}

type Setting = string | ((env: Settings) => string | undefined)

const keptKeys = new Map<string, { readAt: number; keys: Map<string, CryptoKey> }>()

const bareDomain = (domain: string) => domain.replace(/^https?:\/\//, '').replace(/\/+$/, '')

const fromBase64Url = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0))

function readToken(token: string): Token | undefined {
  const parts = token.split('.')
  if (parts.length !== 3) return undefined
  const json = (part: string) => JSON.parse(new TextDecoder().decode(fromBase64Url(part)))
  try {
    return {
      header: json(parts[0]),
      claims: json(parts[1]),
      signed: new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
      signature: fromBase64Url(parts[2]),
    }
  } catch {
    return undefined
  }
}

async function readKeys(team: string): Promise<Map<string, CryptoKey>> {
  const response = await fetch(`https://${team}/cdn-cgi/access/certs`)
  if (!response.ok) throw new Error(`[curlytail] Cloudflare Access's keys for ${team} answered ${response.status}`)
  const { keys = [] }: { keys?: (JsonWebKey & { kid: string })[] } = await response.json()
  const imported = await Promise.all(keys.map(async (jwk) => [jwk.kid, await crypto.subtle.importKey('jwk', jwk, RS256, false, ['verify'])] as const))
  return new Map(imported)
}

async function keyFor(team: string, keyId = ''): Promise<CryptoKey | undefined> {
  const kept = keptKeys.get(team)
  const age = kept ? Date.now() - kept.readAt : Infinity
  if (kept && age < KEYS_KEPT_FOR_MS && (kept.keys.has(keyId) || age < UNKNOWN_KEY_RETRY_MS)) return kept.keys.get(keyId)
  const keys = await readKeys(team)
  keptKeys.set(team, { readAt: Date.now(), keys })
  return keys.get(keyId)
}

function claimsFit(claims: Token['claims'], team: string, audience: string): boolean {
  const now = Date.now() / 1000
  if (claims.iss !== `https://${team}` || ![claims.aud].flat().includes(audience)) return false
  if (typeof claims.exp !== 'number' || claims.exp + CLOCK_LEEWAY_S < now) return false
  return !(typeof claims.nbf === 'number' && claims.nbf - CLOCK_LEEWAY_S > now)
}

const valueOf = (setting: Setting, env: Settings) => (typeof setting === 'function' ? setting(env) : setting)

/**
 * Lets in a request carrying Access's token, signed by `teamDomain`'s keys, for `audience` (the application's AUD tag),
 * and in date. Either setting missing lets nobody in.
 */
export function cloudflareAccess({ teamDomain, audience }: { teamDomain: Setting; audience: Setting }): Auth {
  return async (request, env) => {
    const domain = valueOf(teamDomain, env)
    const application = valueOf(audience, env)
    if (!domain || !application) return false
    const team = bareDomain(domain)
    const token = readToken(request.headers.get('cf-access-jwt-assertion') ?? '')
    if (token?.header.alg !== 'RS256') return false
    const key = await keyFor(team, token.header.kid).catch(() => undefined)
    if (!key) return false
    const signedByAccess = await crypto.subtle.verify(RS256, key, token.signature, token.signed)
    return signedByAccess && claimsFit(token.claims, team, application)
  }
}
