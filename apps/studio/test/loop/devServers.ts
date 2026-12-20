import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { startDevServers } from '../../../../buildtools/test/devServers.ts'

const STUDIO = fileURLToPath(new URL('../../', import.meta.url))
const API = fileURLToPath(new URL('../../../api/', import.meta.url))
const APP = fileURLToPath(new URL('../../../example/app/', import.meta.url))

export interface Loop {
  studio: string
  api: string
  app: string
  folder: string
  close(): Promise<void>
}

/** The example app's dev server, the API's and the studio's, each on a free port and wired as they're deployed. */
export async function startLoop(): Promise<Loop> {
  const { urls, folder, close } = await startDevServers('curlytail-loop-', { app: APP, api: API, studio: STUDIO }, ({ studio, api }, folder) => ({
    STUDIO_DATA: join(folder, 'data'),
    STUDIO_ORIGINS: studio,
    STUDIO_API: api,
    STUDIO: api,
  }))
  return { ...urls, folder, close }
}
