import { type Server, createServer } from 'node:http'
import type { AddressInfo } from 'node:net'

// An app's install as a site serves it, on this machine: app.json, and its studio entry, which takes Curlytail from
// whatever loads it, as a built one does. Its kit draws stories; `files` adds any other file to serve.
const ENTRY = `const { createKit } = await globalThis.__curlytail.load('@curlytail/core')
export default {
  id: 'news',
  kit: createKit({ id: 'news' }),
  samples: [{ id: 'rail', type: 'story', title: 'Rail strike called off' }],
}`

export async function installedApp(files: Record<string, string> = {}): Promise<{ address: string; origin: string; close(): void }> {
  const served: Record<string, string> = {
    '/curlytail/app.json': JSON.stringify({ format: 1, id: 'news', name: 'News', version: 'n1', base: 'n1/', files: ['studio/index.js'] }),
    '/curlytail/n1/studio/index.js': ENTRY,
    ...files,
  }
  const site: Server = createServer((request, response) => {
    const file = served[request.url ?? '']
    if (file === undefined) return void response.writeHead(404).end()
    response.writeHead(200, { 'content-type': request.url?.endsWith('.js') ? 'text/javascript' : 'application/json' }).end(file)
  })
  await new Promise<void>((resolve) => site.listen(0, '127.0.0.1', resolve))
  const origin = `http://127.0.0.1:${(site.address() as AddressInfo).port}`
  return { address: `${origin}/curlytail`, origin, close: () => site.close() }
}
