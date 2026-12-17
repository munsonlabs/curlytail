import { createMemoryHistory } from 'vue-router'
import { vi } from 'vite-plus/test'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import type { HostApp, StudioModule } from '@curlytail/editor/host'
import { createStudioApp } from '@curlytail/studio'

interface Kept {
  drafts: Definition[]
  layouts: LayoutDefinition[] | null
}

// The studio's server, as the studio asks it, over one library kept in memory: "news".
export function serve(news: Kept) {
  const listed = [{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', widgets: news.drafts.length }]
  const answer = (method: string, path: string, body: Record<string, unknown>): unknown => {
    if (path === '/api/settings') return { settings: {} }
    if (path === '/api/libraries') return { libraries: listed }
    if (path === '/api/libraries/summary')
      return { libraries: listed.map((each) => ({ ...each, drafts: news.drafts, samples: [], look: { vars: {}, icons: {} }, modules: {} })) }
    const [, , , id, kind] = path.split('/')
    if (id !== 'news') return undefined
    if (kind === 'drafts') return { widgets: news.drafts, revision: 1 }
    if (kind === 'layouts' && method === 'PUT') news.layouts = body.layouts as LayoutDefinition[]
    if (kind === 'layouts') return { layouts: news.layouts, revision: 1 }
    if (kind === 'theme') return { vars: {}, revision: 1 }
    if (kind === 'icons') return { icons: {} }
    if (kind === 'samples') return { samples: {} }
    if (kind === 'fonts') return { fonts: {} }
    return undefined
  }
  vi.stubGlobal('fetch', async (url: string | URL, init: RequestInit = {}) => {
    const address = new URL(String(url), location.origin)
    if (address.origin !== location.origin) return new Response('Gone', { status: 404 })
    const answered = answer(init.method ?? 'GET', address.pathname, typeof init.body === 'string' ? JSON.parse(init.body) : {})
    return answered ? Response.json(answered) : Response.json({ error: 'No such thing.' }, { status: 404 })
  })
  return news
}

export function mountStudio(at: string, { modules, app }: { modules: StudioModule[]; app: HostApp }) {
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
