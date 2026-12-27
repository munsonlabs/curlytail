import { createMemoryHistory } from 'vue-router'
import { vi } from 'vite-plus/test'
import { createKit, type Definition, type LayoutDefinition, type TokenValues } from '@curlytail/core'
import type { StudioModule } from '@curlytail/editor/host'
import type { FontUpload } from '@curlytail/sdk/client'
import { createStudioApp } from '@curlytail/studio'
import ai from '@curlytail/ai/studio'

export const card = (): Definition => ({
  version: 2,
  id: 'card',
  name: 'Card',
  match: [{ path: 'type', op: 'equals', value: 'story' }],
  root: { id: 'root', type: 'Stack', children: [{ id: 'title', type: 'Text', props: { text: 'Harbour reopens' } }] },
})

// What the AI answers, by its path (`/api/change`), as a stand-in for a model, or a promise of it, answered when it
// settles; a path it hasn't got isn't there.
export type Answers = Record<string, (body: Record<string, unknown>) => unknown>

// The AI's own path for one its API answers itself (`/api/change` for `/api/ai/change`).
const callOf = (path: string) => path.replace(/^\/api\/ai\//, '/api/')

// The studio's server, as the studio asks it, over one library kept in memory, "news", and the AI's routes `answers`
// has, answered by its API itself (`/api/ai/…`) as a hosted one is: with none, it answers no AI.
export function serve(answers: Answers = {}) {
  const news = {
    drafts: [card()],
    vars: {} as TokenValues,
    fonts: [] as FontUpload[],
    layouts: null as LayoutDefinition[] | null,
    samples: undefined as { list?: unknown[] } | undefined,
    asked: [] as string[],
  }
  const listed = [{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', widgets: 1 }]
  const answer = (method: string, path: string, body: Record<string, unknown>): unknown => {
    if (path === '/api/ai/hosted' && !answers[path]) return Object.keys(answers).length ? { hosted: true } : undefined
    const answering = answers[path] ?? (path.startsWith('/api/ai/') ? answers[callOf(path)] : undefined)
    if (answering) return (news.asked.push(path), answering(body))
    if (path === '/api/settings') return { settings: {} }
    if (path === '/api/libraries') return { libraries: listed }
    if (path === '/api/libraries/summary')
      return { libraries: listed.map((each) => ({ ...each, drafts: news.drafts, samples: [], look: { vars: {}, icons: {} }, modules: {} })) }
    const [, , , id, kind, more] = path.split('/')
    if (id !== 'news') return undefined
    if (kind === 'drafts' && method === 'PUT') news.drafts = body.widgets as Definition[]
    if (kind === 'drafts') return { widgets: news.drafts, revision: 1 }
    if (kind === 'theme' && method === 'PUT') news.vars = body.vars as TokenValues
    if (kind === 'theme') return { vars: news.vars, revision: 1 }
    if (kind === 'fonts' && more === 'files') news.fonts.push(body as unknown as FontUpload)
    if (kind === 'fonts') return { fonts: {} }
    if (kind === 'layouts' && method === 'PUT') news.layouts = body.layouts as LayoutDefinition[]
    if (kind === 'layouts') return { layouts: news.layouts, revision: 1 }
    if (kind === 'samples' && method === 'PUT') news.samples = body.samples as { list?: unknown[] }
    if (kind === 'icons') return { icons: {} }
    if (kind === 'samples') return { samples: news.samples ?? {} }
    return undefined
  }
  vi.stubGlobal('fetch', async (url: string | URL, init: RequestInit = {}) => {
    const address = new URL(String(url), location.origin)
    if (address.origin !== location.origin) return new Response('Gone', { status: 404 })
    const answered = await answer(init.method ?? 'GET', address.pathname, typeof init.body === 'string' ? JSON.parse(init.body) : {})
    return answered === undefined ? Response.json({ error: 'No such thing.' }, { status: 404 }) : Response.json(answered)
  })
  return news
}

export const app = () => ({ id: 'stories', kit: createKit({ id: 'stories' }), samples: [{ id: 's1', type: 'story', title: 'Harbour reopens' }] })

// How long a studio may take to draw its first page, from a cold start on a busy machine.
export const FIRST_PAGE = 15_000

// `own`, the AI module as the studio's given it: a test may hold back one of its parts.
export function mountStudio(at: string, more: StudioModule[] = [], own: StudioModule = ai) {
  const host = document.createElement('div')
  document.body.append(host)
  const history = createMemoryHistory()
  history.replace(at)
  const studio = createStudioApp({ modules: [own, ...more], app: app(), history })
  studio.mount(host)
  return () => {
    studio.unmount()
    host.remove()
  }
}
