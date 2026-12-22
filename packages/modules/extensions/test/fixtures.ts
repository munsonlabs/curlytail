import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createPublication } from '@curlytail/core/editing'
import { createKit } from '@curlytail/core'
import { type ServerModule, createHandler } from '@curlytail/server'
import { fileStorage } from '@curlytail/server/node'
import releases from '@curlytail/releases/server'
import { extensionsServer } from '@curlytail/extensions/server'

export type Answer = { status: number; headers: Headers; body: any }

// A studio with the extensions module and releases, over files in a folder of its own; a zip's address answered by `zips`.
export function studioWith({
  zips = {} as Record<string, Uint8Array>,
  host = 'studio.example.com',
  more = [] as ServerModule[],
  onThisMachine = false,
} = {}) {
  const storage = fileStorage(mkdtempSync(join(tmpdir(), 'curlytail-extensions-')))
  const fetched: string[] = []
  const fetch = async (url: string, { onThisMachine }: { onThisMachine: boolean }) => {
    fetched.push(`${url}${onThisMachine ? ' (local)' : ''}`)
    return zips[url] ? new Response(zips[url] as BodyInit) : new Response('', { status: 404 })
  }
  // Signed in as whoever a request's `x-signed-in` names, as an auth knows a person.
  const signedIn = (request: Request) => ({ person: request.headers.get('x-signed-in') ?? undefined })
  const handler = createHandler({ auth: signedIn, modules: [extensionsServer({ fetch, onThisMachine }), releases, ...more] })
  async function send(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<Answer> {
    const request = new Request(`https://${host}${path}`, {
      method,
      headers: { 'content-type': 'application/json', ...headers },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    })
    const answer = (await handler.fetch(request, { storage }))!
    const text = await answer.text()
    const json = answer.headers.get('content-type')?.includes('json')
    return { status: answer.status, headers: answer.headers, body: json && text ? JSON.parse(text) : text }
  }
  const asked = async (url: string | URL, init?: RequestInit) =>
    (await handler.fetch(new Request(new URL(url, `https://${host}`), init), { storage }))!
  return { send, asked, fetched, storage }
}

// A build's files as a page sends them to be kept, unzipped: base64 by path, with its manifest.
export const bundle = (
  files: Record<string, string>,
  manifest: unknown = { entry: Object.keys(files).find((path) => path.endsWith('.js')), styles: [] },
) => ({
  files: Object.fromEntries(Object.entries(files).map(([path, text]) => [path, Buffer.from(text).toString('base64')])),
  manifest,
})

const card = { version: 2, id: 'card', name: 'Card', root: { id: 'root', type: 'Text', props: { text: 'Hi' } } }

// What a page publishes, naming the library's kept extensions as the studio does.
export const publication = (extensions: string[] = []) => ({ publication: createPublication(createKit(), [card], { extensions }) })
