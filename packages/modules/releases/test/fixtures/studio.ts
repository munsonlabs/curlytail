import { type Definition, type LayoutDefinition, createKit, defineBlock } from '@curlytail/core'
import { createPublication, kitManifest } from '@curlytail/core/editing'
import { type ServerModule, type SignedIn, type Storage, createHandler } from '@curlytail/server'
import type { Role } from '@curlytail/sdk/api'
import { buildsServer } from '@curlytail/builds/server'
import releases from '@curlytail/releases/server'
import { defineComponent, h } from 'vue'

export const ADDRESS = 'https://app.example.com/curlytail'

const Quote = defineBlock({ type: 'Quote', props: { text: { type: 'string', default: '' } }, component: defineComponent(() => () => h('q')) })

// The studio's kit has Quote; a build installed before it was added hasn't.
export const kit = createKit({ id: 'stories', blocks: [Quote] })
export const withoutQuote = kitManifest(createKit({ id: 'stories' }))

export const card = (text = 'Hello'): Definition => ({
  version: 2,
  id: 'card',
  name: 'Card',
  root: { id: 'root', type: 'Stack', children: [{ id: 'title', type: 'Text', props: { text } }] },
})

export const quote: Definition = { version: 2, id: 'quote', name: 'Pull quote', root: { id: 'root', type: 'Quote', props: { text: 'So it goes' } } }

export const front: LayoutDefinition = {
  id: 'front',
  name: 'Front page',
  sections: [{ id: 'main', slots: [{ id: 'lead', span: { sm: 12 } }] }],
} as LayoutDefinition

export function memoryStorage() {
  const files = new Map<string, string>()
  const storage: Storage = {
    read: async (key) => files.get(key),
    readBytes: async (key) => (files.has(key) ? new TextEncoder().encode(files.get(key)) : undefined),
    write: async (key, text) => void files.set(key, text),
    writeBytes: async (key, bytes) => void files.set(key, new TextDecoder().decode(bytes)),
    list: async (folder) => [...files.keys()].filter((key) => key.startsWith(`${folder}/`)).sort(),
    remove: async (key) => [...files.keys()].forEach((each) => (each === key || each.startsWith(`${key}/`)) && files.delete(each)),
  }
  return { files, storage }
}

// A site serving one install at ADDRESS, changed by installing another build.
export function appSite() {
  const files = new Map<string, string>()
  function install(
    version: string,
    { kit: manifest, label, webviews = {} }: { kit?: unknown; label?: string; webviews?: Record<string, unknown> } = {},
  ) {
    const kits = Object.keys(webviews).map((webview) => `webviews/${webview}/kit.json`)
    const listed = ['studio/index.js', ...(manifest ? ['studio/kit.json'] : []), ...kits]
    files.set('app.json', JSON.stringify({ format: 1, id: 'stories', name: 'Stories', version, label, base: `${version}/`, files: listed }))
    if (manifest) files.set(`${version}/studio/kit.json`, JSON.stringify(manifest))
    for (const [webview, kit] of Object.entries(webviews)) files.set(`${version}/webviews/${webview}/kit.json`, JSON.stringify(kit))
  }
  const fetch = async (url: string) => {
    const file = url.startsWith(`${ADDRESS}/`) ? files.get(url.slice(ADDRESS.length + 1)) : undefined
    return file === undefined ? new Response('', { status: 404 }) : new Response(file)
  }
  return { files, install, fetch }
}

export function extensionsWith(devLinks: Record<string, string>, kept: Record<string, string[]> = {}): ServerModule {
  return {
    name: 'extensions',
    provides: {
      extensions: {
        devLink: async (_context: unknown, library: string) => (devLinks[library] ? { name: devLinks[library] } : undefined),
        keptPaths: async (_context: unknown, library: string) => kept[library] ?? [],
        blocksOf: async () => ({}),
        restoreList: async () => [],
      },
    },
  }
}

// Everyone a publisher, as with no roles set, until `actAs` gives the next requests a role, and who they are.
export function studioWith(modules: ServerModule[] = []) {
  const { files, storage } = memoryStorage()
  let signedIn: SignedIn | undefined
  const handler = createHandler({ auth: () => signedIn ?? true, modules: [...modules, releases] })
  const actAs = (role?: Role, who: Omit<SignedIn, 'role'> = {}) => void (signedIn = role && { role, ...who })
  async function send(method: string, path: string, body?: unknown) {
    const request = new Request(`https://studio.example.com${path}`, {
      method,
      headers: { 'content-type': 'application/json' },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    })
    const answer = (await handler.fetch(request, { storage }))!
    return { status: answer.status, body: await answer.json() }
  }
  const publishing = (widgets: Definition[], more: { note?: string; layouts?: LayoutDefinition[]; vars?: object; build?: string } = {}) => ({
    publication: createPublication(kit, widgets, { publishedAt: '2026-12-01T09:00:00.000Z', vars: more.vars as never }),
    ...(more.note !== undefined && { note: more.note }),
    ...(more.layouts && { layouts: more.layouts }),
    ...(more.build && { build: more.build }),
  })
  const publish = (library: string, widgets: Definition[], more?: Parameters<typeof publishing>[1]) =>
    send('POST', `/api/releases/${library}`, publishing(widgets, more))
  // What an app reads under /published/, as the server answers it.
  const fetchPublished = async (url: string | URL) => (await handler.fetch(new Request(new URL(url, 'https://studio.example.com')), { storage }))!
  // The studio's own client, its requests answered by this server.
  const asked = async (url: string | URL, init?: RequestInit) =>
    (await handler.fetch(new Request(new URL(url, 'https://studio.example.com'), init), { storage }))!
  return { files, send, publish, publishing, fetchPublished, asked, actAs }
}

export function studioOverApp(site = appSite()) {
  const studio = studioWith([buildsServer({ fetch: site.fetch })])
  const named = async (library: string) => {
    await studio.send('POST', '/api/libraries', { id: library })
    await studio.send('PUT', `/api/builds/libraries/${library}`, { apps: [{ name: 'Production', address: ADDRESS }] })
  }
  return { ...studio, site, named }
}
