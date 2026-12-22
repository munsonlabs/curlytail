import { isPlainHttpToPublicHost } from '../addresses/hosts'

export type Fetch = (input: string | URL | Request, init?: RequestInit) => Promise<Response>

// Read as it's asked, so whatever `fetch` is then (a test's stand-in, say) is the one used.
export const currentFetch: Fetch = (input, init) => globalThis.fetch(input, init)

interface IssuerConfiguration {
  issuer: string
  jwks_uri: string
  token_endpoint?: string
  token_endpoint_auth_methods_supported?: string[]
}

type Discovered = { configuration: IssuerConfiguration; problem?: undefined } | { problem: string; configuration?: undefined }

const withoutTrailingSlash = (address: string) => address.replace(/\/+$/, '')

// An issuer that never answers is taken as down, so what asks it isn't held up for good.
export const ISSUER_TIMEOUT_MS = 10_000

const configurationAddress = (issuer: string) => `${withoutTrailingSlash(issuer)}/.well-known/openid-configuration`

// Read over plain http from a public host, keys could be anyone's, and a secret sent there anyone's to read.
const plainHttpIn = (configuration: Partial<IssuerConfiguration>) =>
  [configuration.jwks_uri, configuration.token_endpoint].find((address) => typeof address === 'string' && isPlainHttpToPublicHost(address))

// The issuer a configuration names must be the one asked of, or anyone answering that address could name its own.
async function discover(issuer: string, fetch: Fetch): Promise<Discovered> {
  if (isPlainHttpToPublicHost(issuer))
    return { problem: `The issuer ${issuer} is plain http: its keys are read only over https, or from this machine or its network.` }
  const address = configurationAddress(issuer)
  const answer = await fetch(address, { signal: AbortSignal.timeout(ISSUER_TIMEOUT_MS) }).catch(() => undefined)
  if (!answer?.ok) return { problem: `The issuer's configuration, ${address}, ${answer ? `answered ${answer.status}` : "didn't answer"}.` }
  const configuration = (await answer.json().catch(() => undefined)) as Partial<IssuerConfiguration> | undefined
  if (typeof configuration?.issuer !== 'string' || typeof configuration.jwks_uri !== 'string' || !URL.canParse(configuration.jwks_uri))
    return { problem: `The issuer's configuration, ${address}, names no issuer or keys.` }
  if (withoutTrailingSlash(configuration.issuer) !== withoutTrailingSlash(issuer))
    return { problem: `The configuration at ${address} is ${configuration.issuer}'s, not ${issuer}'s.` }
  const plainHttp = plainHttpIn(configuration)
  if (plainHttp) return { problem: `The issuer's configuration, ${address}, names ${plainHttp}, plain http: keys and tokens go only over https.` }
  return { configuration: configuration as IssuerConfiguration }
}

// Read once and kept; one that failed is read again next time, so an issuer that was down is found once it's up.
export function keptDiscovery(issuer: string, fetch: Fetch): () => Promise<Discovered> {
  let kept: Promise<Discovered> | undefined
  return () => {
    kept ??= discover(issuer, fetch).then((found) => {
      if (found.problem) kept = undefined
      return found
    })
    return kept
  }
}
