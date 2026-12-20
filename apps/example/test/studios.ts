import { readFile } from 'node:fs/promises'
import { type Server, createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join, normalize } from 'node:path'
import type { Definition } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { buildsServer } from '@curlytail/studio/modules/builds/server'
import releases from '@curlytail/studio/modules/releases/server'
import { createHandler } from '@curlytail/studio/server'
import { fileStorage, toNodeMiddleware } from '@curlytail/studio/server/node'
import { exampleKit } from 'example-kit'
import { vi } from 'vite-plus/test'

const listening = (server: Server) =>
  new Promise<string>((resolve) => server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${(server.address() as AddressInfo).port}`)))

// A site serving a folder as it is: where an environment's build is uploaded.
export async function aSite(folder: string) {
  const server = createServer((request, answer) => {
    const path = normalize(decodeURIComponent(new URL(request.url!, 'http://site').pathname))
    readFile(join(folder, path))
      .then((file) => answer.writeHead(200, { 'content-type': 'application/json' }).end(file))
      .catch(() => answer.writeHead(404).end())
  })
  return { address: await listening(server), close: () => server.close() }
}

// Each studio's address as readers reach it, answered by its server on this machine: a deploy names none on this one.
const studios = new Map<string, string>()
const fetchFromNode = globalThis.fetch
export function reachStudios() {
  vi.stubGlobal('fetch', (url: string | URL | Request, init?: RequestInit) => {
    const asked = new URL(url instanceof Request ? url.url : url)
    const local = studios.get(asked.origin)
    return fetchFromNode(local ? `${local}${asked.pathname}${asked.search}` : url, init)
  })
}

// An environment's studio, its files in `folder`, with the modules a deploy asks: releases, and builds.
export async function aStudio(folder: string, environment: string) {
  const storage = fileStorage(folder)
  const handler = createHandler({ auth: () => true, modules: [buildsServer({ onThisMachine: true }), releases] })
  const answer = toNodeMiddleware(handler, storage)
  const server = createServer((request, response) => answer(request, response, () => response.writeHead(404).end()))
  const local = await listening(server)
  const address = `https://${environment}.studio.example.com`
  studios.set(address, local)
  const send = async (method: string, path: string, body?: unknown) =>
    (await fetchFromNode(`${local}${path}`, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json()
  // A library on the app installed at `app`, with `widgets` live.
  async function live(library: string, app: string, widgets: Definition[]) {
    await send('POST', '/api/libraries', { id: library })
    await send('PUT', `/api/builds/libraries/${library}`, { apps: [{ name: 'Live', address: app }] })
    const { release } = await send('POST', `/api/releases/${library}`, { publication: createPublication(exampleKit, widgets) })
    await send('POST', `/api/releases/${library}/channels/live`, { release: release.number })
  }
  return { address, live, close: () => server.close() }
}
