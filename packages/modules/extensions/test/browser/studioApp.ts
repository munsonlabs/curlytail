import { createMemoryHistory } from 'vue-router'
import { vi } from 'vite-plus/test'
import { createKit, type Definition } from '@curlytail/core'
import type { StudioModule } from '@curlytail/editor/host'
import { createHandler } from '@curlytail/server'
import type { Role } from '@curlytail/sdk/api'
import { createClient } from '@curlytail/sdk/client'
import { createStudioApp } from '@curlytail/studio'
import extensionsServer from '@curlytail/extensions/server'
import releasesServer from '@curlytail/releases/server'

// Where the studio's server is, for its page: what's published there that a page imports is served from `test/served/`.
export const SERVER = new URL('/test/served', location.href).href

export const kit = createKit({ id: 'news' })
export const card: Definition = {
  version: 2,
  id: 'card',
  name: 'Card',
  root: { id: 'root', type: 'Stack', children: [{ id: 'title', type: 'Text', props: { text: 'Hello' } }] },
}

function memoryStorage() {
  const files = new Map<string, Uint8Array>()
  const bytes = (text: string) => new TextEncoder().encode(text)
  return {
    read: async (key: string) => (files.has(key) ? new TextDecoder().decode(files.get(key)) : undefined),
    readBytes: async (key: string) => files.get(key),
    write: async (key: string, text: string) => void files.set(key, bytes(text)),
    writeBytes: async (key: string, value: Uint8Array) => void files.set(key, value),
    list: async (folder: string) => [...files.keys()].filter((key) => key.startsWith(`${folder}/`)).sort(),
    remove: async (key: string) => [...files.keys()].forEach((each) => (each === key || each.startsWith(`${key}/`)) && files.delete(each)),
  }
}

// The studio's own server, in the page, over storage in memory: every request the studio's page sends is answered by it.
// `signInAs(role)` shares "news" with everyone, and whoever asks after has that role across the studio.
export async function serve() {
  const storage = memoryStorage()
  let signedIn: true | { person: string; role: Role } = true
  const handler = createHandler({ auth: () => signedIn, modules: [extensionsServer, releasesServer] })
  const answer = async (url: string | URL | Request, init?: RequestInit) => {
    const asked = new URL(url instanceof Request ? url.url : url, location.href)
    if (asked.href.startsWith(SERVER)) asked.pathname = asked.pathname.slice(new URL(SERVER).pathname.length)
    return (await handler.fetch(new Request(asked, init), { storage })) ?? new Response('Not here', { status: 404 })
  }
  vi.stubGlobal('fetch', answer)
  const client = createClient({ base: SERVER })
  await client.createLibrary('news', 'News')
  await client.saveDrafts('news', [card])
  async function signInAs(role: Role) {
    await client.requests.api('PUT', '/api/libraries/news/access', { access: { everyone: true, shares: [] } })
    signedIn = { person: 'kit@example.com', role }
  }
  return { client, signInAs }
}

export function mountStudio(at: string, modules: StudioModule[]) {
  const host = document.createElement('div')
  document.body.append(host)
  const history = createMemoryHistory()
  history.replace(at)
  const studio = createStudioApp({ modules, history, server: SERVER, app: { kit, samples: [{ title: 'Harbour reopens' }], widgets: [] } })
  studio.mount(host)
  return () => {
    studio.unmount()
    host.remove()
  }
}
