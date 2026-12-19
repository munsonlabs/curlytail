import { clientCredentials } from '@munsonlabs/tokengate'
import { ServerError } from '../server/serverError'

type Environment = Record<string, string | undefined>

type TokenFor = ReturnType<typeof clientCredentials>

const processEnv = (): Environment => (globalThis as { process?: { env: Environment } }).process?.env ?? {}

// One for each client, kept for the process, so a script asking with every request asks the provider again only once
// its token is nearly out.
const tokens = new Map<string, TokenFor>()

// Read as it's asked, so whatever `fetch` is then (a test's stand-in, say) is the one used.
const currentFetch = (input: string | URL | Request, init?: RequestInit) => globalThis.fetch(input, init)

function tokenFor(env: Environment): TokenFor {
  const { CURLYTAIL_OIDC_ISSUER: issuer = '', CURLYTAIL_CLIENT_ID: clientId = '', CURLYTAIL_CLIENT_SECRET: clientSecret = '' } = env
  const audience = env.CURLYTAIL_OIDC_AUDIENCE || undefined
  const audienceParameter = env.CURLYTAIL_OIDC_AUDIENCE_PARAMETER || undefined
  const scope = env.CURLYTAIL_OIDC_SCOPE || undefined
  const key = JSON.stringify([issuer, clientId, clientSecret, audience, audienceParameter, scope])
  if (!tokens.has(key))
    tokens.set(key, clientCredentials({ issuer, clientId, clientSecret, audience, audienceParameter, scope, fetch: currentFetch }))
  return tokens.get(key)!
}

async function bearerByClientCredentials(env: Environment): Promise<string> {
  if (!env.CURLYTAIL_CLIENT_ID || !env.CURLYTAIL_CLIENT_SECRET)
    throw new ServerError(
      'Set CURLYTAIL_CLIENT_ID and CURLYTAIL_CLIENT_SECRET with CURLYTAIL_OIDC_ISSUER: a script signs in as a client of the provider.',
      401,
    )
  const { token, problem } = await tokenFor(env)()
  if (problem !== undefined) throw new ServerError(`Couldn’t sign in by client credentials: ${problem}`, 401)
  return token
}

// From the environment, so no secret is ever in a command's arguments, where the shell's history and the process list show it.
export async function serverHeaders(env: Environment = processEnv()): Promise<Record<string, string>> {
  const { CURLYTAIL_TOKEN: token, CURLYTAIL_PASSWORD: password, CF_ACCESS_CLIENT_ID: id, CF_ACCESS_CLIENT_SECRET: secret } = env
  if (token && password) throw new Error('[curlytail] Set CURLYTAIL_TOKEN or CURLYTAIL_PASSWORD, not both: a server is locked with one.')
  if (token && env.CURLYTAIL_OIDC_ISSUER)
    throw new ServerError('Set CURLYTAIL_TOKEN or CURLYTAIL_OIDC_ISSUER, not both: a script signs in with a token it has or one it asks for.', 401)
  const bearer = token || (env.CURLYTAIL_OIDC_ISSUER ? await bearerByClientCredentials(env) : '')
  return {
    ...(bearer && { Authorization: `Bearer ${bearer}` }),
    // The browser's login box sends a user's name too; the server checks only the password.
    ...(password && { Authorization: `Basic ${btoa(`curlytail:${password}`)}` }),
    ...(id && secret && { 'CF-Access-Client-Id': id, 'CF-Access-Client-Secret': secret }),
  }
}
