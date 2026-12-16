import { mkdtempSync, rmSync } from 'node:fs'
import { type AddressInfo, type Server, createServer as createNetServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { type ViteDevServer, createServer } from 'vite'

const STUDIO = fileURLToPath(new URL('../../', import.meta.url))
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
  feed: string
  folder: string
  feedServer: ViteDevServer
  close(): Promise<void>
}

/**
 * The stories feed's dev server and the studio's, each on a free port, the studio editing with the kit the feed
 * installs and keeping its files in a folder of the test's own; the feed reading what that studio publishes.
 */
export async function startLoop(): Promise<Loop> {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-loop-'))
  const [studioPort, feedPort] = await freePorts(2)
  const studio = `http://localhost:${studioPort}`
  const feed = `http://localhost:${feedPort}`
  const settings = {
    STUDIO_DATA: join(folder, 'data'),
    VITE_APP_ADDRESS: `${feed}/curlytail`,
    VITE_PUBLISHED: `${studio}/published/stories/`,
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
    const studioServer = await serve(STUDIO, studioPort, join(folder, 'studio-cache'))
    servers.push(studioServer)
    await studioServer.listen()
    return { studio, feed, folder, feedServer, close }
  } catch (error) {
    await close()
    throw error
  }
}
