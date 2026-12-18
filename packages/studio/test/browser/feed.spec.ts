import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { defineModule } from '@curlytail/editor/host'
import { card, kit, mountStudio, serve } from './studioApp'

const stories = { id: 'stories', kit, samples: [{ id: 'one' }], widgets: [card] }
const feedPage = () => `${location.origin}/a-feed/`
const shownAt = () => document.querySelector<HTMLIFrameElement>('[role="dialog"] iframe')?.src
const openPhone = () => page.getByRole('button', { name: 'The feed, on a phone' }).click()
const releases = (channels: Record<string, unknown>) =>
  defineModule({ name: 'releases', provides: () => ({ releases: { channelsOf: () => channels } }) })

let unmount = () => {}
beforeEach(() => localStorage.clear())
afterEach(() => {
  unmount()
  vi.unstubAllGlobals()
})

describe('the feed on a phone, from the header', () => {
  it('opens the studio’s feed with no library open, and the open library’s page with one', async () => {
    serve()
    unmount = mountStudio('/', { app: stories, feedUrl: feedPage() })
    await openPhone()
    await expect.poll(shownAt).toBe(feedPage())
    unmount()
    unmount = mountStudio('/libraries/news', { app: stories, feedUrl: feedPage() })
    await openPhone()
    await expect.poll(shownAt).toBe(`${feedPage()}?library=news`)
  })

  it('draws it on the device picked, remembered in this browser', async () => {
    serve()
    unmount = mountStudio('/libraries/news', { app: stories, feedUrl: feedPage() })
    await openPhone()
    await expect.element(page.getByText('What readers get, on a phone.')).toBeInTheDocument()
    // A phone's panel is too narrow for every control: the device is in the one menu they fold into.
    await page.getByRole('button', { name: 'Device, platform and zoom' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'On a tablet', exact: true }).click()
    await expect.element(page.getByText('What readers get, on a tablet.')).toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: 'Device: On a tablet', exact: true })).toHaveAttribute('aria-pressed', 'true')
    unmount()
    unmount = mountStudio('/libraries/news', { app: stories, feedUrl: feedPage() })
    await openPhone()
    await expect.element(page.getByText('What readers get, on a tablet.')).toBeInTheDocument()
  })

  it('picks one of a library’s feeds, or all of them', async () => {
    const feeds = [
      { id: 'uk', label: 'UK', url: 'https://uk.example.com/stories' },
      { id: 'world', label: 'World', url: 'https://world.example.com/stories' },
    ]
    serve([{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [card], samples: { feeds } }])
    unmount = mountStudio('/libraries/news', { app: stories, feedUrl: `${feedPage()}{feed}` })
    await openPhone()
    await expect.poll(shownAt).toBe(`${feedPage()}all?library=news`)
    await page.getByRole('button', { name: 'Which feed' }).click()
    await page.getByRole('menuitemcheckbox', { name: 'World' }).click()
    await expect.poll(shownAt).toBe(`${feedPage()}world?library=news`)
  })

  it('offers Preview only where the library has a release there', async () => {
    serve()
    unmount = mountStudio('/libraries/news', { app: stories, feedUrl: feedPage(), modules: [releases({ preview: { version: 2 } })] })
    await openPhone()
    await page.getByRole('radio', { name: 'Preview' }).click()
    await expect.poll(shownAt).toBe(`${feedPage()}?library=news&channel=preview`)
    unmount()
    unmount = mountStudio('/libraries/news', { app: stories, feedUrl: feedPage(), modules: [releases({})] })
    await openPhone()
    await expect.poll(shownAt).toBe(`${feedPage()}?library=news`)
    expect(page.getByRole('radio', { name: 'Preview' }).query()).toBeNull()
  })

  it('picks one of the apps a library’s installed in, its page from its own install, remembered in this browser', async () => {
    const pageOf = (app: string) => `${location.origin}/${app}/`
    const apps = defineModule({
      name: 'builds',
      provides: () => ({
        app: {
          appsOf: () => ({ apps: [{ name: 'Staging' }, { name: 'Production' }], edit: 'Staging' }),
          appOf: () => ({ ...stories, preview: `${pageOf('staging')}?library={library}` }),
          pagesOf: (_library: string, app: string) => ({ preview: `${pageOf(app.toLowerCase())}?library={library}`, webviewPages: {} }),
        },
      }),
    })
    serve()
    unmount = mountStudio('/libraries/news', { app: stories, feedUrl: feedPage(), modules: [apps] })
    await openPhone()
    await expect.poll(shownAt).toBe(`${pageOf('staging')}?library=news`)
    await page.getByRole('button', { name: 'Which app' }).click()
    await page.getByRole('menuitemcheckbox', { name: /^Production/ }).click()
    await expect.poll(shownAt).toBe(`${pageOf('production')}?library=news`)
    unmount()
    unmount = mountStudio('/libraries/news', { app: stories, feedUrl: feedPage(), modules: [apps] })
    await openPhone()
    await expect.poll(shownAt).toBe(`${pageOf('production')}?library=news`)
  })
})
