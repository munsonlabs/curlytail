import type { SignInOptions, StudioConfig } from '../types'

export const STUDIO_CONFIG_PATH = '/studio.json'

export type ReadConfig = { config: StudioConfig; problem?: undefined } | { problem: string; config?: undefined }

const THIS_MACHINE = ['localhost', '127.0.0.1']

// A token is sent to the API, and the sign-in's code to the issuer: neither over plain HTTP, but on this machine.
function unsafeAddress(address: string): boolean {
  if (!URL.canParse(address)) return true
  const { protocol, hostname } = new URL(address)
  return !(protocol === 'https:' || (protocol === 'http:' && THIS_MACHINE.includes(hostname)))
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

const optionalText = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined)

function signInOf(oidc: Record<string, unknown>): SignInOptions | string {
  const [issuer, clientId] = [optionalText(oidc.issuer), optionalText(oidc.clientId)]
  if (!issuer || !clientId) return `${STUDIO_CONFIG_PATH}'s oidc needs its provider's issuer and the studio's clientId.`
  if (unsafeAddress(issuer)) return `${STUDIO_CONFIG_PATH}'s oidc.issuer, ${issuer}, isn't an https:// address.`
  const [audience, audienceParameter, scope] = [optionalText(oidc.audience), optionalText(oidc.audienceParameter), optionalText(oidc.scope)]
  return { issuer, clientId, ...(audience && { audience }), ...(audienceParameter && { audienceParameter }), ...(scope && { scope }) }
}

function configIn(file: unknown, origin: string): ReadConfig {
  if (!isObject(file)) return { problem: `[curlytail] ${STUDIO_CONFIG_PATH} isn't a JSON object: { "api", "oidc" }.` }
  if (file.api !== undefined && typeof file.api !== 'string') return { problem: `[curlytail] ${STUDIO_CONFIG_PATH}'s api is an address.` }
  const api = optionalText(file.api) ?? origin
  if (unsafeAddress(api)) return { problem: `[curlytail] ${STUDIO_CONFIG_PATH}'s api, ${api}, isn't an https:// address.` }
  if (file.oidc === undefined) return { config: { api } }
  if (!isObject(file.oidc)) return { problem: `[curlytail] ${STUDIO_CONFIG_PATH}'s oidc is an object: { "issuer", "clientId", "audience" }.` }
  const oidc = signInOf(file.oidc)
  return typeof oidc === 'string' ? { problem: `[curlytail] ${oidc}` } : { config: { api, oidc } }
}

/**
 * The studio's config, `/studio.json` on its own address, read afresh each time: its API's address and the OIDC provider
 * it signs in with. With none there, its API is its own address and nobody signs in. Nothing in the page's address
 * changes it.
 */
export async function readStudioConfig({ origin = globalThis.location?.origin ?? '' }: { origin?: string } = {}): Promise<ReadConfig> {
  const answer = await fetch(`${origin}${STUDIO_CONFIG_PATH}`, { cache: 'no-cache' }).catch(() => undefined)
  if (answer?.status === 404) return configIn({}, origin)
  if (!answer?.ok) return { problem: `[curlytail] ${STUDIO_CONFIG_PATH} ${answer ? `answered ${answer.status}` : "didn't answer"}.` }
  const file = await answer.json().catch(() => undefined)
  return file === undefined ? { problem: `[curlytail] ${STUDIO_CONFIG_PATH} isn't JSON.` } : configIn(file, origin)
}
