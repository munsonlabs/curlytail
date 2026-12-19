import { mkdtempSync, rmSync } from 'node:fs'
import { type AddressInfo, type Server, createServer as createNetServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { type ViteDevServer, createServer } from 'vite'

const STUDIO = fileURLToPath(new URL('../../', import.meta.url))
const API = fileURLToPath(new URL('../../../api/', import.meta.url))
const FEED = fileURLToPath(new URL('../../../../examples/stories/apps/feed/', import.meta.url))

function openProbe() {
  return new Promise<Server>((resolve, reject) => {
    const probe = createNetServer()
    probe.once('error', reject)
    probe.listen(0, 'localhost', () => resolve(probe))
  })
}

// Every probe stays open until all have their port, or the system could hand the same free port out twice.
async function freePorts(count: number) {
  const probes = await Promise.all(Array.from({ length: count }, openProbe))
  const ports = probes.map((probe) => (probe.address() as AddressInfo).port)
  await Promise.all(probes.map((probe) => new Promise((resolve) => probe.close(resolve))))
  return ports
}

// Each its own Vite cache, in the folder the test makes, not that of a dev server already running on the same app.
const serve = (root: string, port: number, cacheDir: string) =>
  createServer({
    configFile: join(root, 'vite.config.ts'),
    root,
    cacheDir,
    logLevel: 'error',
    clearScreen: false,
    server: { port, strictPort: true, open: false },
  })

export interface Loop {
  studio: string
  api: string
  feed: string
  folder: string
  close(): Promise<void>
}

/**
 * The stories feed's dev server, the API's and the studio's, each on a free port, as they're deployed apart: the API
 * keeping its files in a folder of the test's own and answering the studio's address (`STUDIO_ORIGINS`), the studio
 * calling it (`STUDIO_API`, which its dev server answers `/studio.json` with), and the feed's install naming it (`STUDIO`), so the feed reads what it publishes. The
 * studio has no app built in: a library names the feed's.
 */
export async function startLoop(): Promise<Loop> {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-loop-'))
  const [studioPort, apiPort, feedPort] = await freePorts(3)
  const studio = `http://localhost:${studioPort}`
  const api = `http://localhost:${apiPort}`
  const feed = `http://localhost:${feedPort}`
  const settings = {
    STUDIO_DATA: join(folder, 'data'),
    STUDIO_ORIGINS: studio,
    STUDIO_API: api,
    STUDIO: api,
  }
  const before = Object.fromEntries(Object.keys(settings).map((name) => [name, process.env[name]]))
  Object.assign(process.env, settings)
  const servers: ViteDevServer[] = []
  async function close() {
    await Promise.allSettled(servers.map((server) => server.close()))
    for (const [name, value] of Object.entries(before))
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    rmSync(folder, { recursive: true, force: true })
  }
  try {
    const feedServer = await serve(FEED, feedPort, join(folder, 'feed-cache'))
    servers.push(feedServer)
    await feedServer.listen()
    const apiServer = await serve(API, apiPort, join(folder, 'api-cache'))
    servers.push(apiServer)
    await apiServer.listen()
    const studioServer = await serve(STUDIO, studioPort, join(folder, 'studio-cache'))
    servers.push(studioServer)
    await studioServer.listen()
    return { studio, api, feed, folder, close }
  } catch (error) {
    await close()
    throw error
  }
}
