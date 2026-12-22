import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { startDevServers } from '../../../../buildtools/test/devServers.ts'

const NEWSROOM = fileURLToPath(new URL('../', import.meta.url))
const APP = fileURLToPath(new URL('../../app/', import.meta.url))
const API = fileURLToPath(new URL('../../../api/', import.meta.url))

export interface Servers {
  newsroom: string
  app: string
  api: string
  close(): Promise<void>
}

/**
 * The newsroom's dev server, with its stand-in provider, the example app's, whose install a library names as its app, and the
 * API's, letting in only that provider's tokens and answering the newsroom's address: each on a free port.
 */
export async function startServers(): Promise<Servers> {
  const roots = { newsroom: NEWSROOM, app: APP, api: API }
  const { urls, close } = await startDevServers('curlytail-newsroom-', roots, ({ newsroom, api }, folder) => ({
    STUDIO_DATA: join(folder, 'data'),
    STUDIO_ORIGINS: newsroom,
    STUDIO_API: api,
    STUDIO: api,
    OIDC_ISSUER: `${newsroom}/oidc`,
    OIDC_AUDIENCE: `${api}/api`,
    STUDIO_OIDC_ISSUER: undefined,
    STUDIO_OIDC_AUDIENCE: undefined,
  }))
  return { ...urls, close }
}
