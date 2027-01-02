import { mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createPublication } from '@curlytail/core/editing'
import releases from '@curlytail/studio/modules/releases/server'
import { createHandler } from '@curlytail/studio/server'
import { fileStorage, toNodeMiddleware } from '@curlytail/studio/server/node'
import { exampleKit, layouts, widgets } from 'example-kit'

export const LIBRARY = 'example'

export async function startStudio(): Promise<{ address: string; close: () => Promise<void> }> {
  const folder = await mkdtemp(join(tmpdir(), 'curlytail-bench-'))
  const handler = createHandler({ auth: () => true, modules: [releases] })
  const answer = toNodeMiddleware(handler, fileStorage(folder))
  const server = createServer((request, response) => answer(request, response, () => response.writeHead(404).end()))
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`

  const send = async (path: string, body: unknown) => {
    const response = await fetch(`${address}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    if (!response.ok) throw new Error(`${path} answered ${response.status}: ${await response.text()}`)
    return response.json()
  }
  await send('/api/libraries', { id: LIBRARY })
  const { release } = await send(`/api/releases/${LIBRARY}`, { publication: createPublication(exampleKit, widgets), layouts })
  await send(`/api/releases/${LIBRARY}/channels/live`, { release: release.number })

  return {
    address,
    close: async () => {
      server.closeAllConnections()
      await new Promise((resolve) => server.close(resolve))
      await rm(folder, { recursive: true, force: true })
    },
  }
}
