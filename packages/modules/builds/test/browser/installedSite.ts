// The browser specs' site, built in Node before they run: the fixture app built with its element, and a library
// published beside it, served as any static host would, to any origin.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { dirname, extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import type { TestProject } from 'vite-plus/test/node'
import { curlytail } from '@curlytail/builds/vite'
import { createKit } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { packagesFromSource } from '../../../../vite.source.ts'

declare module 'vitest' {
  export interface ProvidedContext {
    site: string
  }
}

const FIXTURE = fileURLToPath(new URL('../fixtures/app/', import.meta.url))
// Apart from the unit specs' apps, which they remove as they finish.
const SITES = fileURLToPath(new URL('../.sites/', import.meta.url))
const TYPES: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }

const greeting = { version: 2, id: 'greeting', name: 'Greeting', root: { id: 'root', type: 'Text', props: { text: 'Hello from the install' } } }

function served(folder: string): Server {
  return createServer((request, response) => {
    const file = normalize(join(folder, decodeURIComponent((request.url ?? '/').split('?')[0]!)))
    response.setHeader('Access-Control-Allow-Origin', '*')
    if (!file.startsWith(folder + sep) || !existsSync(file) || !statSync(file).isFile()) return response.writeHead(404).end()
    response.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
    response.end(readFileSync(file))
  })
}

function publish(folder: string) {
  for (const [path, text] of Object.entries(createPublication(createKit({ id: 'news' }), [greeting]).files)) {
    const file = join(folder, 'published', 'news', path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, text)
  }
}

export default async function setup(project: TestProject) {
  mkdirSync(SITES, { recursive: true })
  const root = mkdtempSync(join(SITES, 'site-'))
  cpSync(FIXTURE, root, { recursive: true })
  const dist = join(root, 'dist')
  const server = served(dist)
  await new Promise<void>((listening) => server.listen(0, '127.0.0.1', listening))
  const site = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  await build({
    root,
    configFile: false,
    logLevel: 'silent',
    resolve: { alias: packagesFromSource },
    plugins: [curlytail({ id: 'news', entry: './studio.ts', element: true, devStudio: site })],
    build: { outDir: 'dist', lib: { entry: './label.ts', formats: ['es'] } },
  })
  publish(dist)
  project.provide('site', site)
  return async () => {
    await new Promise((closed) => server.close(closed))
    rmSync(root, { recursive: true, force: true })
  }
}
