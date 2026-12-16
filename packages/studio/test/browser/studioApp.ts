import { createMemoryHistory } from 'vue-router'
import { vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import type { HostApp, StudioModule } from '@curlytail/editor/host'
import { createStudioApp } from '@curlytail/studio'

export const kit = createKit({ sources: [] })

export const card: Definition = {
  version: 2,
  id: 'card',
  name: 'Card',
  root: { id: 'words', type: 'Text', props: { text: 'Rail strike called off' } },
}

export const scores: Definition = {
  version: 2,
  id: 'scores',
  name: 'Scores',
  root: { id: 'words', type: 'Text', props: { text: 'Full time' } },
}

interface Kept {
  id: string
  name: string
  createdAt: string
  drafts: Definition[]
  vars?: Record<string, string>
  samples?: Record<string, unknown>
  fonts?: Record<string, unknown>
}

// The studio's server, as the studio asks it, over libraries kept in memory: "news" holding one draft, to begin with.
export function serve(libraries: Kept[] = [{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [card] }]) {
  const listed = () => libraries.map(({ id, name, createdAt, drafts }) => ({ id, name, createdAt, widgets: drafts.length }))
  const find = (id: string) => libraries.find((library) => library.id === id)
  const answer = (method: string, path: string, body: Record<string, unknown>): unknown => {
    if (path === '/api/settings') return { settings: {} }
    if (path === '/api/libraries' && method === 'POST') {
      const made = { id: body.id as string, name: body.name as string, createdAt: new Date().toISOString(), drafts: [] }
      libraries.push(made)
      return { library: made }
    }
    if (path === '/api/libraries') return { libraries: listed() }
    if (path === '/api/libraries/summary')
      return {
        libraries: listed().map((each) => ({ ...each, drafts: find(each.id)!.drafts, samples: [], look: { vars: {}, icons: {} }, modules: {} })),
      }
    const [, , , id, kind] = path.split('/')
    const library = find(id ?? '')
    if (!library) return undefined
    if (kind === 'drafts' && method === 'PUT') library.drafts = body.widgets as Definition[]
    if (kind === 'drafts') return { widgets: library.drafts, revision: 1 }
    if (kind === 'layouts') return { layouts: [], revision: 1 }
    if (kind === 'theme' && method === 'PUT') library.vars = body.vars as Record<string, string>
    if (kind === 'theme') return { vars: library.vars ?? {}, revision: 1 }
    if (kind === 'icons') return { icons: {} }
    if (kind === 'samples' && method === 'PUT') library.samples = body.samples as Record<string, unknown>
    if (kind === 'samples') return { samples: library.samples ?? {} }
    if (kind === 'fonts') return { fonts: library.fonts ?? {} }
    return undefined
  }
  vi.stubGlobal('fetch', async (url: string | URL, init: RequestInit = {}) => {
    const address = new URL(String(url), location.origin)
    if (address.origin !== location.origin) return new Response('Gone', { status: 404 })
    const path = address.pathname
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : {}
    const answered = answer(init.method ?? 'GET', path, body)
    return answered ? Response.json(answered) : Response.json({ error: 'No such thing.' }, { status: 404 })
  })
  return libraries
}

export function mountStudio(at: string, { modules = [], app }: { modules?: StudioModule[]; app?: HostApp | (() => Promise<HostApp>) } = {}) {
  const host = document.createElement('div')
  document.body.append(host)
  const history = createMemoryHistory()
  history.replace(at)
  const studio = createStudioApp({ modules, app, history })
  studio.mount(host)
  return () => {
    studio.unmount()
    host.remove()
  }
}
