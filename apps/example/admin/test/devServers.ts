import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { startDevServers } from '../../../../buildtools/test/devServers.ts'

const SIGN_IN = fileURLToPath(new URL('../../sign-in/', import.meta.url))
const ADMIN = fileURLToPath(new URL('../', import.meta.url))
const APP = fileURLToPath(new URL('../../app/', import.meta.url))
const API = fileURLToPath(new URL('../../../api/', import.meta.url))

export interface Servers {
  signIn: string
  admin: string
  app: string
  api: string
  close(): Promise<void>
}

/**
 * The example's sign-in, a stand-in provider; the admin's dev server, signing in through it; the example app's, whose
 * install a library names as its app; and the API's, letting in only that provider's tokens and answering the admin's
 * address: each on a free port.
 */
export async function startServers(): Promise<Servers> {
  const roots = { signIn: SIGN_IN, admin: ADMIN, app: APP, api: API }
  const { urls, close } = await startDevServers('curlytail-admin-', roots, ({ signIn, admin, api }, folder) => ({
    STUDIO_DATA: join(folder, 'data'),
    STUDIO_ORIGINS: admin,
    STUDIO_API: api,
    STUDIO: api,
    OIDC_ISSUER: signIn,
    OIDC_AUDIENCE: `${api}/api`,
    STUDIO_OIDC_ISSUER: signIn,
    STUDIO_OIDC_AUDIENCE: undefined,
  }))
  return { ...urls, close }
}
