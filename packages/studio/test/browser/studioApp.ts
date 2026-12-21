import { createMemoryHistory } from 'vue-router'
import { expect, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { createKit } from '@curlytail/core'
import type { Definition, LayoutDefinition, LookOrigin } from '@curlytail/core'
import type { HostApp, StudioModule } from '@curlytail/editor/host'
import type { LibrarySharing, Role, SignedInAs } from '@curlytail/sdk/api'
import { type Session, createStudioApp } from '@curlytail/studio'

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
  layouts?: LayoutDefinition[]
  lookTemplate?: LookOrigin | null
  samples?: Record<string, unknown>
  fonts?: Record<string, unknown>
  role?: Role
  access?: LibrarySharing
}

// The studio's server, as the studio asks it, over libraries kept in memory: "news" holding one draft, to begin with;
// `me`, who it says is signed in, where it says.
export function serve(
  libraries: Kept[] = [{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [card] }],
  settings: Record<string, unknown> = {},
  me?: SignedInAs,
) {
  const listed = () =>
    libraries.map(({ id, name, createdAt, drafts, role }) => ({ id, name, createdAt, widgets: drafts.length, ...(role && { role }) }))
  const find = (id: string) => libraries.find((library) => library.id === id)
  const trashed: (Kept & { deletedAt: string; keptUntil: string })[] = []
  const answer = (method: string, path: string, body: Record<string, unknown>): unknown => {
    if (path === '/api/me') return me
    if (path === '/api/settings' && method === 'PUT') {
      const sent = body.settings as { branding?: { logo?: string } }
      if ((sent.branding?.logo?.length ?? 0) > 50_000) return Response.json({ error: 'The logo is over 50 KB.' }, { status: 400 })
      settings = sent
    }
    if (path === '/api/settings') return { settings }
    if (path === '/api/libraries/trash')
      return { libraries: trashed.map(({ id, name, createdAt, deletedAt, keptUntil }) => ({ id, name, createdAt, deletedAt, keptUntil })) }
    const restoring = /^\/api\/libraries\/trash\/([^/]+)\/restore$/.exec(path)
    if (restoring) {
      const back = trashed.splice(
        trashed.findIndex((library) => library.id === restoring[1]),
        1,
      )[0]!
      libraries.push(back)
      return { library: back }
    }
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
    const [, , , id, kind, part] = path.split('/')
    const library = find(id ?? '')
    if (!library) return undefined
    if (!kind && method === 'DELETE') {
      libraries.splice(libraries.indexOf(library), 1)
      trashed.push({ ...library, deletedAt: '2026-03-01T00:00:00.000Z', keptUntil: '2026-03-31T00:00:00.000Z' })
      return { removed: library.id }
    }
    if (kind === 'drafts' && method === 'PUT') library.drafts = body.widgets as Definition[]
    if (kind === 'drafts') return { widgets: library.drafts, revision: 1 }
    if (kind === 'layouts' && method === 'PUT') library.layouts = body.layouts as LayoutDefinition[]
    if (kind === 'layouts') return { layouts: library.layouts ?? [], revision: 1 }
    if (kind === 'theme' && part === 'template' && method === 'PUT') library.lookTemplate = body.template as LookOrigin | null
    if (kind === 'theme' && part === 'template') return { template: library.lookTemplate ?? null }
    if (kind === 'theme' && method === 'PUT') library.vars = body.vars as Record<string, string>
    if (kind === 'theme') return { vars: library.vars ?? {}, revision: 1 }
    if (kind === 'icons') return { icons: {} }
    if (kind === 'samples' && method === 'PUT') library.samples = body.samples as Record<string, unknown>
    if (kind === 'samples') return { samples: library.samples ?? {} }
    if (kind === 'fonts') return { fonts: library.fonts ?? {} }
    if (kind === 'access' && method === 'PUT' && (body.access as LibrarySharing).shares.some((share) => /\s/.test(share.who)))
      return Response.json({ error: 'Share with an email, a domain, a group or a client id.' }, { status: 400 })
    if (kind === 'access' && method === 'PUT') library.access = body.access as LibrarySharing
    if (kind === 'access') return { access: library.access ?? { shares: [] } }
    return undefined
  }
  vi.stubGlobal('fetch', async (url: string | URL, init: RequestInit = {}) => {
    const address = new URL(String(url), location.origin)
    if (address.origin !== location.origin) return new Response('Gone', { status: 404 })
    const path = address.pathname
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : {}
    const answered = answer(init.method ?? 'GET', path, body)
    if (answered instanceof Response) return answered
    return answered ? Response.json(answered) : Response.json({ error: 'No such thing.' }, { status: 404 })
  })
  return libraries
}

export function mountStudio(
  at: string,
  {
    modules = [],
    app,
    pageUrl,
    session,
  }: { modules?: StudioModule[]; app?: HostApp | (() => Promise<HostApp>); pageUrl?: string; session?: Session } = {},
) {
  const host = document.createElement('div')
  document.body.append(host)
  const history = createMemoryHistory()
  history.replace(at)
  const studio = createStudioApp({ modules, app, history, pageUrl, session })
  studio.mount(host)
  return () => {
    studio.unmount()
    host.remove()
  }
}

// What the server answers at `path` held back until `arrive`.
export function hold(path: string) {
  const served = globalThis.fetch
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => (arrive = resolve))
  vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) => {
    if (new URL(String(url), location.origin).pathname === path) await arrived
    return served(url, init)
  })
  return arrive
}

// A toast's action misses a click while the toast slides in, so a test clicks it once it has come to rest.
export async function undoOnToast(title: string) {
  await expect.element(page.getByText(title)).toBeVisible()
  const toast = page.getByText(title).element().closest('.base-toast')!
  await Promise.all(toast.getAnimations({ subtree: true }).map((animation) => animation.finished))
  await page.elementLocator(toast).getByRole('button', { name: 'Undo' }).click()
}

/**
 * Where each element `selector` matches is in every frame from now, until `stop`, which says each that moved once it was
 * drawn, and where it went: none, where what's on screen stays put while the rest arrives.
 */
export function watchBoxes(selector: string) {
  const boxes = new Map<Element, Set<string>>()
  let watching = true
  const everyFrame = () => {
    for (const element of document.querySelectorAll(selector)) {
      const { left, top, width, height } = element.getBoundingClientRect()
      const seen = boxes.get(element) ?? new Set<string>()
      boxes.set(element, seen.add(`${Math.round(left)},${Math.round(top)} ${Math.round(width)}x${Math.round(height)}`))
    }
    if (watching) requestAnimationFrame(everyFrame)
  }
  requestAnimationFrame(everyFrame)
  return {
    stop() {
      watching = false
      return [...boxes].filter(([, seen]) => seen.size > 1).map(([element, seen]) => `${element.getAttribute('class')}: ${[...seen].join(' → ')}`)
    },
  }
}
