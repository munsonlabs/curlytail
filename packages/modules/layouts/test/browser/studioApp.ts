import { createMemoryHistory } from 'vue-router'
import { expect, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import type { HostApp, StudioModule } from '@curlytail/editor/host'
import type { SignedInAs } from '@curlytail/sdk/api'
import { createStudioApp } from '@curlytail/studio'

interface Kept {
  drafts: Definition[]
  layouts: LayoutDefinition[] | null
  // How many times the layouts were saved, as the fake counts them.
  layoutSaves?: number
}

// The studio's server, as the studio asks it, over one library kept in memory: "news"; `me`, who it says is signed in.
export function serve(news: Kept, me?: SignedInAs) {
  const listed = [{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', widgets: news.drafts.length }]
  const answer = (method: string, path: string, body: Record<string, unknown>): unknown => {
    if (path === '/api/me') return me
    if (path === '/api/settings') return { settings: {} }
    if (path === '/api/libraries') return { libraries: listed }
    if (path === '/api/libraries/summary')
      return { libraries: listed.map((each) => ({ ...each, drafts: news.drafts, samples: [], look: { vars: {}, icons: {} }, modules: {} })) }
    const [, , , id, kind] = path.split('/')
    if (id !== 'news') return undefined
    if (kind === 'drafts') return { widgets: news.drafts, revision: 1 }
    if (kind === 'layouts' && method === 'PUT') {
      news.layouts = body.layouts as LayoutDefinition[]
      news.layoutSaves = (news.layoutSaves ?? 0) + 1
    }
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

// A toast's action misses a click while the toast slides in, so a test clicks it once it has come to rest.
export async function undoOnToast(title: string) {
  await expect.element(page.getByText(title)).toBeVisible()
  const toast = page.getByText(title).element().closest('.base-toast')!
  await Promise.all(toast.getAnimations({ subtree: true }).map((animation) => animation.finished))
  await page.elementLocator(toast).getByRole('button', { name: 'Undo' }).click()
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
