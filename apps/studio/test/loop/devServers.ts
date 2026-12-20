import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { startDevServers } from '../../../../buildtools/test/devServers.ts'

const STUDIO = fileURLToPath(new URL('../../', import.meta.url))
const API = fileURLToPath(new URL('../../../api/', import.meta.url))
const FEED = fileURLToPath(new URL('../../../example/feed/', import.meta.url))

export interface Loop {
  studio: string
  api: string
  feed: string
  folder: string
  close(): Promise<void>
}

/**
 * The example's feed's dev server, the API's and the studio's, each on a free port, as they're deployed apart: the API
 * keeping its files in a folder of the test's own and answering the studio's address (`STUDIO_ORIGINS`), the studio
 * calling it (`STUDIO_API`, which its dev server answers `/studio.json` with), and the feed's install naming it
 * (`STUDIO`), so the feed reads what it publishes. The studio has no app built in: a library names the feed's.
 */
export async function startLoop(): Promise<Loop> {
  const { urls, folder, close } = await startDevServers('curlytail-loop-', { feed: FEED, api: API, studio: STUDIO }, ({ studio, api }, folder) => ({
    STUDIO_DATA: join(folder, 'data'),
    STUDIO_ORIGINS: studio,
    STUDIO_API: api,
    STUDIO: api,
  }))
  return { ...urls, folder, close }
}
