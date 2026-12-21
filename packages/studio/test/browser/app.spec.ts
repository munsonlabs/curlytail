import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import { AppPage, definePlugin, lazy } from '@curlytail/editor'
import { BaseButton, EditorPill } from '@curlytail/pegboard'
import { defineModule, useHost } from '@curlytail/editor/host'
import { createStudioApp } from '@curlytail/studio'
import { fakeAppService } from '../fakeAppService'
import { kit, mountStudio, serve, watchBoxes } from './studioApp'

const pageSaying = (words: string) => async () => defineComponent({ render: () => h('main', h('h1', words)) })

let unmount = () => {}
afterEach(async () => {
  await page.viewport(1280, 800)
  unmount()
  vi.unstubAllGlobals()
})

describe('the studio as an app, in a browser', () => {
  it('puts a module page with a tab among the library’s tabs at its order, and one with a menu in its menu', async () => {
    serve()
    const notes = defineModule({
      name: 'notes',
      pages: [
        {
          path: '/libraries/:library/notes',
          name: 'notes',
          component: pageSaying('Notes'),
          tab: { label: 'Notes', icon: 'i-lucide-notebook', order: 60 },
        },
        {
          path: '/libraries/:library/drafts',
          name: 'drafts',
          component: pageSaying('Drafts'),
          tab: { label: 'Drafts', icon: 'i-lucide-files', order: 20 },
        },
        { path: '/libraries/:library/export', name: 'export', component: pageSaying('Export'), menu: { label: 'Export', icon: 'i-lucide-download' } },
      ],
    })
    unmount = mountStudio('/libraries/news/notes', { modules: [notes], app: { id: 'stories', kit } })
    await expect.element(page.getByRole('heading', { name: 'Notes' })).toBeVisible()
    const tabs = page.getByRole('navigation', { name: 'News' }).getByRole('link')
    await expect.poll(() => tabs.elements().map((tab) => tab.textContent?.trim())).toEqual(['Widgets', 'Theme', 'Drafts', 'Notes'])
    await expect.element(page.getByRole('link', { name: 'Notes' })).toHaveAttribute('aria-current', 'page')
    await page.getByRole('button', { name: 'News' }).click()
    await expect.element(page.getByRole('menuitem', { name: 'Export' })).toBeVisible()
  })

  it('refuses a module page named as one of the studio’s own, in a sentence', () => {
    const clash = defineModule({ name: 'notes', pages: [{ path: '/notes/settings', name: 'settings', component: pageSaying('Notes') }] })
    expect(() => createStudioApp({ modules: [clash] })).toThrow("[curlytail] notes's page can't be named \"settings\": it's one of the studio's own.")
  })

  it('draws a page that fills the window with no header', async () => {
    serve()
    const layouts = defineModule({
      name: 'layouts',
      pages: [{ path: '/layouts/:library/:layout', name: 'layout', component: pageSaying('The layout editor'), fills: 'layout' }],
    })
    unmount = mountStudio('/layouts/news/front', { modules: [layouts], app: { id: 'stories', kit } })
    await expect.element(page.getByRole('heading', { name: 'The layout editor' })).toBeVisible()
    expect(document.querySelector('.app-head')).toBeNull()
  })

  it('opens the editor on the library’s drafts, with each module’s plugin', async () => {
    serve()
    const Said = defineComponent({
      props: ['library'],
      render(this: { library: string }) {
        return h('p', { 'data-said': '' }, `Notes for ${this.library}`)
      },
    })
    const notes = defineModule({
      name: 'notes',
      plugin: (context) => definePlugin({ name: 'notes', overlays: [{ component: Said, props: { library: context.library } }] }),
    })
    unmount = mountStudio('/edit/news/card', { modules: [notes], app: { id: 'stories', kit, samples: [{ id: 'one' }] } })
    await expect.element(page.getByText('Rail strike called off').first()).toBeVisible()
    await expect.element(page.getByText('Notes for news')).toBeVisible()
    expect(document.querySelector('.app-head')).toBeNull()
  })

  it.each([
    ['on a screen', 1280],
    ['on a phone', 414],
  ])('keeps the editor’s skeleton until a plugin’s part in its bars is in, nothing in them moving once drawn, %s', async (_, width) => {
    await page.viewport(width, 800)
    serve()
    let arrive = () => {}
    const arrived = new Promise<void>((resolve) => (arrive = resolve))
    const Ask = defineComponent(() => () => h(EditorPill, { 'data-top-bar': '' }, () => h(BaseButton, { label: 'Ask a friend', size: 'md' })))
    const asking = defineModule({
      name: 'asking',
      plugin: () => definePlugin({ name: 'asking', top: [lazy(async () => (await arrived, Ask))] }),
    })
    const watching = watchBoxes('[data-top-bar]')
    unmount = mountStudio('/edit/news/card', { modules: [asking], app: { id: 'stories', kit, samples: [{ id: 'one' }] } })
    await expect.element(page.getByRole('status', { name: 'Opening the library…' })).toBeVisible()
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(page.getByRole('status', { name: 'Opening the library…' }).query()).not.toBeNull()
    arrive()
    await expect.element(page.getByRole('button', { name: 'Ask a friend' })).toBeVisible()
    await expect.element(page.getByText('Rail strike called off').first()).toBeVisible()
    await new Promise(requestAnimationFrame)
    expect(watching.stop()).toEqual([])
  })

  it('shows each module’s app-missing part, with why, for a library with no app', async () => {
    serve()
    const Missing = defineComponent({
      props: ['library', 'problem'],
      render(this: { library: string; problem: string }) {
        return h('p', `Install an app for ${this.library}: ${this.problem}`)
      },
    })
    const builds = defineModule({
      name: 'builds',
      parts: { 'app-missing': async () => Missing },
      provides: () => ({ app: fakeAppService({ problemOf: () => 'it names none' }) }),
    })
    unmount = mountStudio('/edit/news/card', { modules: [builds] })
    await expect.element(page.getByText('Install an app for news: it names none')).toBeVisible()
  })

  it('says there’s no app to edit with when no module says more', async () => {
    serve()
    unmount = mountStudio('/edit/news')
    await expect.element(page.getByRole('heading', { name: 'No app to edit with' })).toBeVisible()
  })

  it('gives every page the host', async () => {
    serve()
    let named = ''
    const peek = defineModule({
      name: 'peek',
      pages: [
        {
          path: '/peek',
          name: 'peek',
          component: async () => defineComponent(() => ((named = useHost().libraryName('news')), () => h('h1', 'Peek'))),
        },
      ],
    })
    unmount = mountStudio('/peek', { modules: [peek], app: { id: 'stories', kit } })
    await expect.element(page.getByRole('heading', { name: 'Peek' })).toBeVisible()
    expect(named).toBe('News')
  })

  it('puts a page’s actions in the header, its bars folding to fit a phone on one row', async () => {
    serve()
    const Overview = async () =>
      defineComponent({
        render: () => h(AppPage, { title: 'News' }, { actions: () => h(BaseButton, { label: 'New widget', icon: 'i-lucide-plus' }) }),
      })
    const pages = ['Widgets', 'Notes', 'Releases', 'Settings'].map((label, at) => ({
      path: `/libraries/:library/${label.toLowerCase()}`,
      name: `pages-${label.toLowerCase()}`,
      component: Overview,
      tab: { label, icon: 'i-lucide-plus', order: at },
    }))
    unmount = mountStudio('/libraries/news/widgets', { modules: [defineModule({ name: 'pages', pages })], app: { id: 'stories', kit } })
    const button = page.getByRole('button', { name: 'New widget' })
    await expect.element(button).toBeVisible()
    expect(button.element().closest('.app-head')).not.toBeNull()
    await page.viewport(390, 800)
    const bars = () => [...document.querySelectorAll('[data-head-bar]')].map((bar) => bar.getBoundingClientRect())
    await expect
      .poll(() => bars().every((bar, at, all) => bar.right <= 390 && bar.top === all[0]!.top && (at === 0 || bar.left >= all[at - 1]!.right)))
      .toBe(true)
  })

  it.each([
    ['on a screen', 1280],
    ['on a phone', 414],
  ])('draws the header with its first page while that page’s code comes in, its actions never moving once drawn, %s', async (_, width) => {
    await page.viewport(width, 800)
    serve()
    let listed = () => {}
    const librariesListed = new Promise<void>((resolve) => (listed = resolve))
    const served = globalThis.fetch
    vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) => {
      const answer = await served(url, init)
      if (new URL(String(url), location.origin).pathname === '/api/libraries') listed()
      return answer
    })
    let arrive = () => {}
    const arrived = new Promise<void>((resolve) => (arrive = resolve))
    const Notes = defineComponent({
      render: () => h(AppPage, { title: 'Notes' }, { actions: () => h(BaseButton, { label: 'New note', icon: 'i-lucide-plus', size: 'sm' }) }),
    })
    const notes = defineModule({ name: 'notes', pages: [{ path: '/notes', name: 'notes', component: async () => (await arrived, Notes) }] })
    const painted = new Set<string>()
    let watching = true
    const everyFrame = () => {
      const actions = document.querySelector('.app-head-actions')?.getBoundingClientRect()
      if (actions) painted.add(`${actions.left} ${actions.width}`)
      if (watching) requestAnimationFrame(everyFrame)
    }
    requestAnimationFrame(everyFrame)
    unmount = mountStudio('/notes', { modules: [notes], app: { id: 'stories', kit } })
    await librariesListed
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    expect(document.querySelector('.app-head')).toBeNull()
    arrive()
    await expect.element(page.getByRole('button', { name: 'New note' })).toBeVisible()
    await new Promise(requestAnimationFrame)
    watching = false
    expect(painted.size).toBe(1)
  })

  it('says who’s signed in, and signs them out, from the header', async () => {
    serve()
    const signOut = vi.fn(async () => {})
    const session = { person: () => 'sam@example.com', headers: () => ({}), signInAgain: async () => {}, signOut }
    unmount = mountStudio('/', { session })
    await page.getByRole('button', { name: 'Signed in' }).click()
    await expect.element(page.getByText('sam@example.com')).toBeVisible()
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    expect(signOut).toHaveBeenCalledOnce()
  })

  it('has no one to sign out with nobody signed in, as on this machine', async () => {
    serve()
    unmount = mountStudio('/')
    await expect.element(page.getByRole('link', { name: 'Every library' })).toBeVisible()
    expect(page.getByRole('button', { name: 'Signed in' }).query()).toBeNull()
  })
})
