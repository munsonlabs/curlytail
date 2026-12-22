import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h, ref } from 'vue'
import { createMemoryHistory } from 'vue-router'
import { BaseButton, BaseModal, useNotify, useShortcuts } from '@curlytail/pegboard'
import { type HostApp, defineModule } from '@curlytail/editor/host'
import type { StudioAppOptions } from '@curlytail/studio'

// The studio and the editor are imported only once the host page's looks are taken, so none of their styles is there before.
const studioApp = () => import('./studioApp')
const studioPackage = () => import('@curlytail/studio')

const pressed = ref(0)
const notesPage = async () => {
  const { AppPage } = await import('@curlytail/editor')
  return defineComponent(() => {
    const notify = useNotify()
    useShortcuts([{ keys: ['meta', 'k'], run: () => pressed.value++ }])
    return () =>
      h(AppPage, null, () => [
        h('h1', 'Notes'),
        h(BaseButton, { label: 'Say hello', onClick: () => notify('Hello from the studio') }),
        h(BaseModal, { title: 'A note' }, { default: () => h(BaseButton, { label: 'Open a note' }), body: () => h('p', 'Inside the studio') }),
      ])
  })
}
const notes = defineModule({ name: 'notes', pages: [{ path: '/notes', name: 'notes', component: notesPage }] })

// A host page: its own title, theme, body and header, the studio in a panel between its header and footer.
let panel: HTMLElement
let hostButton: HTMLButtonElement
let hostWords: HTMLElement
const hostStyle = document.createElement('style')
hostStyle.textContent = `
  body { margin: 0.5rem; background: rgb(250, 245, 235); font: 16px/1.5 Georgia, serif; color: rgb(20, 30, 40); }
  .host-panel { height: 480px; }
  .host-head, .host-foot { padding: 12px; }
`
function hostPage() {
  document.head.append(hostStyle)
  document.title = 'The host'
  document.documentElement.classList.add('host-theme')
  const head = Object.assign(document.createElement('header'), { className: 'host-head' })
  hostButton = Object.assign(document.createElement('button'), { textContent: 'Host menu' })
  head.append(hostButton)
  panel = Object.assign(document.createElement('div'), { className: 'host-panel' })
  const foot = Object.assign(document.createElement('footer'), { className: 'host-foot' })
  hostWords = Object.assign(document.createElement('p'), { textContent: 'The host’s own words' })
  foot.append(hostWords)
  document.body.append(head, panel, foot)
  return () => {
    head.remove()
    panel.remove()
    foot.remove()
    hostStyle.remove()
  }
}

const LOOKED_AT = [
  'color',
  'background-color',
  'font-family',
  'font-size',
  'line-height',
  'margin',
  'padding',
  'box-sizing',
  'overflow',
  'color-scheme',
]
const looksOf = (element: Element) => Object.fromEntries(LOOKED_AT.map((name) => [name, getComputedStyle(element).getPropertyValue(name)]))
const hostLooks = () => ({
  title: document.title,
  htmlClass: document.documentElement.className,
  html: looksOf(document.documentElement),
  body: looksOf(document.body),
  button: looksOf(hostButton),
  words: looksOf(hostWords),
  pageHeight: document.documentElement.scrollHeight,
})

let removeHost = () => {}
let before: ReturnType<typeof hostLooks>
beforeAll(() => {
  removeHost = hostPage()
  before = hostLooks()
})
afterAll(() => removeHost())

async function mountEmbedded(options: StudioAppOptions = {}, at = '/') {
  const { kit } = await studioApp()
  const { createStudioApp } = await studioPackage()
  const history = options.base ? undefined : createMemoryHistory()
  history?.replace(at)
  const studio = createStudioApp({ embedded: true, modules: [notes], app: { id: 'stories', kit }, history, ...options })
  studio.mount(panel)
  return () => studio.unmount()
}

const studioRoot = () => panel.querySelector<HTMLElement>('.editor-app')!
const inside = (inner: DOMRect, outer: DOMRect) =>
  inner.left >= outer.left && inner.top >= outer.top && inner.right <= outer.right && inner.bottom <= outer.bottom

let unmount = () => {}
afterEach(() => {
  unmount()
  unmount = () => {}
  vi.unstubAllGlobals()
  pressed.value = 0
})

describe('the studio embedded in another app’s page, in a browser', () => {
  it('changes nothing of the page around it: its title, theme, body and the host’s own elements', async () => {
    const { serve } = await studioApp()
    serve()
    unmount = await mountEmbedded({ scheme: 'dark' }, '/notes')
    await expect.element(page.getByRole('heading', { name: 'Notes' })).toBeVisible()
    await page.getByRole('button', { name: 'Open a note' }).click()
    await expect.element(page.getByText('Inside the studio')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByText('Inside the studio')).not.toBeInTheDocument()
    expect(studioRoot().classList).toContain('dark')
    expect(hostLooks()).toEqual(before)
  })

  it('fills the element it’s mounted in, and scrolls inside it rather than the page', async () => {
    const { serve } = await studioApp()
    const many = Array.from({ length: 30 }, (_, at) => ({ id: `desk-${at}`, name: `Desk ${at}`, createdAt: '2026-01-01T00:00:00.000Z', drafts: [] }))
    serve(many)
    unmount = await mountEmbedded()
    await expect.element(page.getByRole('link', { name: 'Desk 29' })).toBeInTheDocument()
    const root = studioRoot().getBoundingClientRect()
    const given = panel.getBoundingClientRect()
    expect([root.top, root.height, root.width]).toEqual([given.top, given.height, given.width])
    const scroller = studioRoot().querySelector<HTMLElement>('.studio-view')!
    expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
    scroller.scrollTop = 400
    expect(scroller.scrollTop).toBe(400)
    expect(document.documentElement.scrollHeight).toBe(before.pageHeight)
    expect(globalThis.scrollY).toBe(0)
  })

  it('routes under the host’s base, changing only what’s after it, with back and forward', async () => {
    const { serve } = await studioApp()
    serve()
    const left = `${location.pathname}${location.search}`
    history.replaceState(history.state, '', '/studio/')
    try {
      unmount = await mountEmbedded({ base: '/studio/' })
      await page.getByRole('link', { name: 'News' }).click()
      await expect.poll(() => location.pathname).toBe('/studio/libraries/news')
      history.back()
      await expect.poll(() => location.pathname).toBe('/studio/')
      await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
      history.forward()
      await expect.poll(() => location.pathname).toBe('/studio/libraries/news')
    } finally {
      unmount()
      unmount = () => {}
      history.replaceState(null, '', left)
    }
  })

  it('opens its modals and toasts inside its own root, placed within it', async () => {
    const { serve } = await studioApp()
    serve()
    unmount = await mountEmbedded({}, '/notes')
    const root = studioRoot()
    await page.getByRole('button', { name: 'Say hello' }).click()
    await expect.element(page.getByText('Hello from the studio')).toBeVisible()
    const toast = page.getByText('Hello from the studio').element().closest('.base-toast')!
    expect(root.contains(toast)).toBe(true)
    await expect.poll(() => inside(toast.getBoundingClientRect(), root.getBoundingClientRect())).toBe(true)
    await page.getByRole('button', { name: 'Open a note' }).click()
    const dialog = page.getByRole('dialog').element()
    expect(root.contains(dialog)).toBe(true)
    await expect.poll(() => inside(dialog.getBoundingClientRect(), root.getBoundingClientRect())).toBe(true)
  })

  it('hears its shortcuts only while focus is inside it', async () => {
    const { serve } = await studioApp()
    serve()
    unmount = await mountEmbedded({}, '/notes')
    await expect.element(page.getByRole('heading', { name: 'Notes' })).toBeVisible()
    hostButton.focus()
    await userEvent.keyboard('{Meta>}k{/Meta}')
    expect(pressed.value).toBe(0)
    await page.getByRole('heading', { name: 'Notes' }).click()
    await userEvent.keyboard('{Meta>}k{/Meta}')
    expect(pressed.value).toBe(1)
  })

  it('sends the host’s token with every request, and tells the host of a refusal rather than leaving the page', async () => {
    const { serve } = await studioApp()
    serve()
    const served = globalThis.fetch
    const sent: string[] = []
    vi.stubGlobal('fetch', async (url: string | URL, init: RequestInit = {}) => {
      sent.push((init.headers as Record<string, string>).Authorization ?? 'none')
      if (new URL(String(url), location.origin).pathname === '/api/settings') return Response.json({ error: 'Who?' }, { status: 401 })
      return served(url, init)
    })
    const refused = vi.fn()
    const address = location.href
    unmount = await mountEmbedded({ headers: () => ({ Authorization: 'Bearer host-token' }), unauthorized: refused })
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    await expect.poll(() => refused).toHaveBeenCalled()
    expect(new Set(sent)).toEqual(new Set(['Bearer host-token']))
    expect(location.href).toBe(address)
  })

  it('leaves no listener and no element behind once it’s unmounted', async () => {
    const { serve } = await studioApp()
    serve()
    const listening = new Map<string, number>()
    const ids = new WeakMap<object, number>()
    const idOf = (listener: unknown) => ids.get(listener as object) ?? (ids.set(listener as object, Math.random()), ids.get(listener as object))
    const keyOf = (target: EventTarget, type: string, listener: unknown, options?: boolean | EventListenerOptions) =>
      `${target === window ? 'window' : 'document'} ${type}${(typeof options === 'boolean' ? options : options?.capture) ? ' (capture)' : ''}#${idOf(listener)}`
    for (const target of [window, document]) {
      const add = target.addEventListener.bind(target)
      const remove = target.removeEventListener.bind(target)
      vi.spyOn(target, 'addEventListener').mockImplementation((type, listener, options) => {
        const key = keyOf(target, type, listener, options)
        listening.set(key, (listening.get(key) ?? 0) + 1)
        add(type, listener, options)
      })
      vi.spyOn(target, 'removeEventListener').mockImplementation((type, listener, options) => {
        const key = keyOf(target, type, listener, options)
        if (listening.has(key)) listening.set(key, listening.get(key)! - 1)
        remove(type, listener, options)
      })
    }
    const bodyBefore = [...document.body.children]
    const address = `${location.pathname}${location.search}`
    history.replaceState(history.state, '', '/studio/')
    const stop = await mountEmbedded({ base: '/studio/' })
    await page.getByRole('link', { name: 'News' }).click()
    await expect.poll(() => location.pathname).toBe('/studio/libraries/news')
    await page.getByRole('link', { name: 'Theme' }).click()
    stop()
    vi.restoreAllMocks()
    history.replaceState(null, '', address)
    const left = [...listening].filter(([, count]) => count > 0).map(([key]) => key.replace(/#.*/, ''))
    expect(left).toEqual([])
    expect(panel.childElementCount).toBe(0)
    expect([...document.body.children]).toEqual(bodyBefore)
  })
})

const drafts = defineModule({
  name: 'drafts',
  pages: [
    {
      path: '/libraries/:library/drafts',
      name: 'drafts',
      component: async () => defineComponent(() => () => h('h1', 'Drafts')),
      tab: { label: 'Drafts', icon: 'i-lucide-files' },
    },
  ],
})
const tabNames = (named: string) =>
  page
    .getByRole('navigation', { name: named })
    .getByRole('link')
    .elements()
    .map((tab) => tab.textContent?.trim())
const themeButton = () => page.getByRole('button', { name: /^Theme:/ })

// Mounted embedded at `at`, answering the history it's routed in, to read where it went.
async function mountAt(at: string, options: StudioAppOptions = {}) {
  const history = createMemoryHistory()
  history.replace(at)
  unmount = await mountEmbedded({ history, ...options })
  return history
}

describe('the studio embedded as part of the app holding it, in a browser', () => {
  it('draws its bar with no brand mark and no theme button, and leaves the studio’s own Settings out', async () => {
    const { serve } = await studioApp()
    serve()
    const history = await mountAt('/settings')
    await expect.poll(() => history.location).toBe('/')
    await expect.poll(() => tabNames('Curlytail')).toEqual(['Libraries 1'])
    expect(studioRoot().querySelector('.app-head-mark')).toBeNull()
    expect(themeButton().elements()).toEqual([])
    await page.getByRole('link', { name: 'News' }).click()
    await expect.element(page.getByRole('button', { name: 'News' })).toBeVisible()
    expect(themeButton().elements()).toEqual([])
  })

  it('follows the scheme the host gives as it changes, and the device’s when it gives none, whatever was picked before', async () => {
    const { serve } = await studioApp()
    serve()
    localStorage.setItem('pegboard-contained-scheme', 'dark')
    const devicesIsDark = matchMedia('(prefers-color-scheme: dark)').matches
    unmount = await mountEmbedded()
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    expect(studioRoot().classList.contains('dark')).toBe(devicesIsDark)
    unmount()
    const scheme = ref<'light' | 'dark'>('dark')
    unmount = await mountEmbedded({ scheme })
    await expect.poll(() => studioRoot().classList.contains('dark')).toBe(true)
    scheme.value = 'light'
    await expect.poll(() => studioRoot().classList.contains('dark')).toBe(false)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('opens straight into its `library`, with no home and no other library to switch to', async () => {
    const { serve, card } = await studioApp()
    serve([
      { id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [card] },
      { id: 'sport', name: 'Sport', createdAt: '2026-01-01T00:00:00.000Z', drafts: [] },
    ])
    const history = await mountAt('/', { library: 'news' })
    await expect.poll(() => history.location).toBe('/libraries/news')
    await expect.poll(() => tabNames('News')).toEqual(['Widgets', 'Theme'])
    await page.getByRole('button', { name: 'News' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Samples' })).toBeVisible()
    expect(page.getByRole('menuitem', { name: 'Sport' }).elements()).toEqual([])
    expect(page.getByRole('menuitem', { name: 'All libraries' }).elements()).toEqual([])
    unmount()
    const another = await mountAt('/libraries/sport/theme', { library: 'news' })
    await expect.poll(() => another.location).toBe('/libraries/news')
  })

  it('shows only the `pages` listed, opening on the first, and sends any other to it', async () => {
    const { serve } = await studioApp()
    serve()
    const history = await mountAt('/libraries/news/drafts', { library: 'news', pages: ['theme', 'overview'], modules: [drafts] })
    await expect.poll(() => history.location).toBe('/libraries/news/theme')
    await expect.poll(() => tabNames('News')).toEqual(['Widgets', 'Theme'])
    expect(page.getByRole('button', { name: 'News' }).elements(), 'no menu: Samples isn’t listed').toEqual([])
  })

  it('kept to one library, shows the studio’s own Settings when `pages` names it, as a page of no library', async () => {
    const { serve } = await studioApp()
    serve()
    const history = await mountAt('/libraries/news/drafts', { library: 'news', pages: ['settings', 'overview'], modules: [drafts] })
    await expect.poll(() => history.location).toBe('/settings')
  })

  it('keeps a full page as it was: its mark, its theme button, home and Settings', async () => {
    const { mountStudio, serve } = await studioApp()
    serve()
    unmount = mountStudio('/')
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    await expect.poll(() => tabNames('Curlytail')).toEqual(['Libraries 1', 'Settings'])
    expect(document.querySelector('.app-head-mark')).not.toBeNull()
    await expect.element(themeButton()).toBeVisible()
    expect(document.querySelector('.home-hero [data-slot="mark"]'), 'the studio’s own mark over home').not.toBeNull()
  })

  it('draws no mark of the studio’s own over home or a library, and the host’s where it gives one', async () => {
    const { serve } = await studioApp()
    serve()
    const heroMark = () => studioRoot().querySelector('.page-hero [data-slot="mark"]')
    unmount = await mountEmbedded()
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    expect(heroMark()).toBeNull()
    await page.getByRole('link', { name: 'News' }).click()
    await expect.element(page.getByRole('heading', { name: 'News', level: 1 })).toBeVisible()
    expect(heroMark()).toBeNull()
    unmount()
    const drawn = (name: string) => defineComponent(() => () => h('svg', { 'aria-label': name }))
    unmount = await mountEmbedded({ mark: drawn('The host’s mark'), paw: drawn('The host’s paw') })
    await expect.element(page.getByLabelText('The host’s mark')).toBeVisible()
    await page.getByRole('link', { name: 'News' }).click()
    await expect.element(page.getByLabelText('The host’s paw')).toBeVisible()
  })

  it('holds no room for a mark while a library’s overview loads, so its title stays where it is', async () => {
    const { serve, kit } = await studioApp()
    serve()
    let arrive = (_app: HostApp) => {}
    const app = () => new Promise<HostApp>((resolve) => (arrive = resolve))
    await mountAt('/libraries/news', { app })
    await expect.element(page.getByLabelText('Loading the library')).toBeInTheDocument()
    const titleTop = () => page.getByRole('heading', { name: 'News', level: 1 }).element().getBoundingClientRect().top
    const waiting = titleTop()
    arrive({ id: 'stories', kit })
    await expect.element(page.getByLabelText('Loading the library')).not.toBeInTheDocument()
    expect(titleTop()).toBe(waiting)
  })
})
