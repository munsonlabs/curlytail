import type { StandInIssuer } from '@curlytail/sdk/oidc/standin'
import { type Auth, type Env, type ServerModule, createHandler, memoryStorage } from '../src/index'

export const API = 'https://api.example.com'

interface SignedInStudio {
  issuer: StandInIssuer
  auth: Auth
  storage?: ReturnType<typeof memoryStorage>
  env?: Env
  modules?: ServerModule[]
}

// A studio its people sign in to with the stand-in issuer's tokens, each one's email verified unless its claims say.
export function signedInStudio({ issuer, auth, storage = memoryStorage(), env, modules }: SignedInStudio) {
  const handler = createHandler({ auth, modules })
  const as = (claims: Record<string, unknown>) => async (method: string, path: string, body?: unknown) => {
    const token = await issuer.sign({ aud: API, email_verified: true, ...claims })
    const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' }
    const init = { method, headers, ...(body !== undefined && { body: JSON.stringify(body) }) }
    const answer = (await handler.fetch(new Request(`https://studio.example.com${path}`, init), { storage, env }))!
    return { status: answer.status, body: await answer.json() }
  }
  return { storage, as }
}

export type Asker = ReturnType<ReturnType<typeof signedInStudio>['as']>

export const listedIn = async (ask: Asker, path = '/api/libraries') =>
  ((await ask('GET', path)).body.libraries as { id: string; role?: string }[]).map(({ id, role }) => `${id}:${role}`)
