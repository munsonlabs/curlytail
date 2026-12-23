import { createMemoryHistory } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { useHost } from '@curlytail/editor/host'
import { createStudioApp } from '@curlytail/studio'
import { allModules } from '@curlytail/studio/modules'
import { apiWithout, everyModuleBut, moduleNames } from '../everyModuleBut'
import { card, kit } from './studioApp'

// Home's heading, with how many libraries there are.
const HOME = /^Libraries/

// Each page with a heading only it draws, and the module it's from: the studio's own, then each module's.
const PAGES: { path: string; heading: string | RegExp; module?: string }[] = [
  { path: '/', heading: HOME },
  { path: '/libraries/news', heading: /^Widgets/ },
  { path: '/libraries/news/theme', heading: 'Theme' },
  { path: '/libraries/news/samples', heading: 'Samples' },
  { path: '/libraries/news/settings', heading: 'Settings' },
  { path: '/settings', heading: 'Branding' },
  { path: '/settings/api', heading: 'Drafts' },
  { path: '/edit/news/card', heading: 'No sample matches this widget' },
  { path: '/libraries/news/extensions', heading: 'Extensions', module: 'extensions' },
  { path: '/libraries/news/layouts', heading: 'Layouts', module: 'layouts' },
  { path: '/layouts/news/front', heading: 'No layout “front”', module: 'layouts' },
  { path: '/libraries/news/releases', heading: 'Releases', module: 'releases' },
  { path: '/libraries/news/webviews', heading: 'Webviews', module: 'webviews' },
]

// The studio with every module but `left`, its API the same list's, holding "news" with a draft.
async function studioWithout(left: string) {
  const api = apiWithout(left)
  await api.send('POST', '/api/libraries', { id: 'news', name: 'News' })
  await api.send('PUT', '/api/libraries/news/drafts', { widgets: [card] })
  vi.stubGlobal('fetch', async (url: string | URL | Request, init?: RequestInit) => {
    const request = new Request(url instanceof Request ? url : new URL(String(url), location.origin), init)
    return new URL(request.url).origin === location.origin ? api.answer(request) : new Response('Gone', { status: 404 })
  })
  const { pages } = everyModuleBut(left)
  const studio = createStudioApp({ modules: pages, app: { id: 'stories', kit }, history: createMemoryHistory() })
  const errors: unknown[] = []
  studio.config.errorHandler = (error) => void errors.push(error)
  const element = document.createElement('div')
  document.body.append(element)
  studio.mount(element)
  // Every part's code in first, so each is drawn with the page it's on, never after the test's moved on.
  const host = studio.runWithContext(useHost)
  await Promise.all(pages.flatMap((module) => Object.keys(module.parts ?? {})).map((place) => host.fetchParts(place)))
  const unmount = () => {
    studio.unmount()
    element.remove()
  }
  return { router: studio.config.globalProperties.$router, errors, unmount }
}

let unmount = () => {}
afterEach(() => {
  unmount()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('visits every page a module has', () => {
  const opened = (path: string) => `/${path.replace(/^\//, '')}`.replace(':library', 'news').replace(':layout', 'front')
  const modulePages = allModules.flatMap((module) => (module.pages ?? []).map((each) => [module.name, opened(each.path)]))
  expect(modulePages).toEqual(PAGES.filter((each) => each.module).map((each) => [each.module, each.path]))
})

describe.each(moduleNames)('the studio without %s', (left) => {
  it('draws every page of the rest with nothing thrown, and sends its own pages home', async () => {
    const logged = vi.spyOn(console, 'error')
    const studio = await studioWithout(left)
    unmount = studio.unmount
    for (const { path, heading, module } of PAGES) {
      await studio.router.push(path)
      const shown = module === left ? HOME : heading
      await expect.element(page.getByRole('heading', { name: shown, exact: true }).first()).toBeVisible()
      expect(studio.router.currentRoute.value.path).toBe(module === left ? '/' : path)
    }
    expect(studio.errors).toEqual([])
    expect(logged).not.toHaveBeenCalled()
  })
})
