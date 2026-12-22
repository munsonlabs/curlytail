import { mkdtempSync, rmSync } from 'node:fs'
import { type AddressInfo, type Server, createServer as createNetServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ViteDevServer, createServer } from 'vite'

type Settings = Record<string, string | undefined>

export interface DevServers<Name extends string> {
  urls: Record<Name, string>
  folder: string
  close(): Promise<void>
}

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

function setAll(settings: Settings) {
  for (const [name, value] of Object.entries(settings))
    if (value === undefined) delete process.env[name]
    else process.env[name] = value
}

/** Waits for `holds` to be true, asking again every quarter second; past `timeout`, fails saying `what` never happened. */
export async function until(what: string, holds: () => Promise<boolean>, timeout = 60_000) {
  const by = Date.now() + timeout
  while (!(await holds().catch(() => false))) {
    if (Date.now() > by) throw new Error(`${what} never happened in ${timeout / 1000}s`)
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
}

/**
 * Each app's dev server (`roots`, by name, started in that order) on a free port of its own, in a folder the test
 * makes, with the environment `settingsFor` gives from their addresses and that folder: set while they run, and put
 * back as it was once they're closed.
 */
export async function startDevServers<Name extends string>(
  prefix: string,
  roots: Record<Name, string>,
  settingsFor: (urls: Record<Name, string>, folder: string) => Settings,
): Promise<DevServers<Name>> {
  const folder = mkdtempSync(join(tmpdir(), prefix))
  const names = Object.keys(roots) as Name[]
  const ports = await freePorts(names.length)
  const urls = Object.fromEntries(names.map((name, at) => [name, `http://localhost:${ports[at]}`])) as Record<Name, string>
  const settings = settingsFor(urls, folder)
  const before = Object.fromEntries(Object.keys(settings).map((name) => [name, process.env[name]]))
  setAll(settings)
  const servers: ViteDevServer[] = []
  async function close() {
    await Promise.allSettled(servers.map((server) => server.close()))
    setAll(before)
    rmSync(folder, { recursive: true, force: true })
  }
  try {
    for (const [at, name] of names.entries()) {
      const server = await serve(roots[name], ports[at]!, join(folder, `${name}-cache`))
      servers.push(server)
      await server.listen()
    }
    return { urls, folder, close }
  } catch (error) {
    await close()
    throw error
  }
}
