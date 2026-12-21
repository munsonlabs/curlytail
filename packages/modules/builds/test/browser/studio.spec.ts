import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { buildsStudio } from '@curlytail/builds/studio'
import { ADDRESS, entry } from '../fixtures/installed/app'
import { mountStudio, serve } from './studioApp'

const imported = vi.hoisted(() => [] as string[])
vi.mock('../../src/studio/importEntry', async () => {
  const { entry: installed } = await import('../fixtures/installed/app')
  return {
    importEntry: async (url: string) => {
      imported.push(url)
      return { default: installed }
    },
  }
})

const production = (address: string) => ({ apps: [{ name: 'Production', address }], edit: 'Production' })

// What the server answers at `path` held back until `arrive`.
function hold(path: string) {
  const served = globalThis.fetch
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => (arrive = resolve))
  vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) => {
    if (new URL(String(url), location.origin).pathname === path) await arrived
    return served(url, init)
  })
  return arrive
}

let unmount: (() => void) | undefined
afterEach(async () => {
  unmount?.()
  imported.length = 0
  vi.unstubAllGlobals()
  await page.viewport(1280, 900)
})

describe('each library’s app, in a browser', () => {
  it('opens a library naming an address with that app’s kit and samples, saying what’s installed', async () => {
    const at = `${ADDRESS}/opens`
    serve({ apps: { news: production(at) } }, at)
    unmount = mountStudio('/libraries/news', [buildsStudio()])
    await expect.element(page.getByText(entry.samples[0]!.title!).first()).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Sample a1b2c3d4e5f6: its apps' })).toBeVisible()
    expect(imported).toEqual([`${at}/studio/index.js`])
  })

  it('loads the app once for two libraries on one address', async () => {
    const at = `${ADDRESS}/shared`
    const read = serve({ apps: { news: production(at), sport: production(at) } }, at)
    unmount = mountStudio('/', [buildsStudio()])
    await expect.element(page.getByText(entry.samples[0]!.title!).nth(1)).toBeVisible()
    expect([read.appJson, imported.length]).toEqual([1, 1])
  })

  it('says a library names no app, and opens it with the one whose address is said there', async () => {
    const at = `${ADDRESS}/said`
    const studio = { apps: {} }
    serve(studio, at)
    unmount = mountStudio('/libraries/news', [buildsStudio()])
    await expect.element(page.getByRole('heading', { name: 'This library names no app' })).toBeVisible()
    await page.getByRole('textbox', { name: 'Address' }).fill(`${at}/`)
    await page.getByRole('button', { name: 'Save' }).click()
    await expect.element(page.getByText(entry.samples[0]!.title!).first()).toBeVisible()
    expect(studio.apps).toEqual({ news: { apps: [{ name: 'Production', address: at }], edit: 'Production' } })
  })

  it.each([
    ['on a screen', 1280],
    ['on a phone', 414],
  ])('draws why a library can’t open with its apps, nothing moving as they’re read, %s', async (_, width) => {
    await page.viewport(width, 900)
    serve({ apps: {} }, `${ADDRESS}/unmoved`)
    const arriveApps = hold('/api/builds/libraries/news')
    const tops = new Set<number>()
    const watching = new MutationObserver(() => {
      const missing = document.querySelector('.app-missing')
      if (missing) tops.add(missing.getBoundingClientRect().top)
    })
    watching.observe(document.body, { childList: true, subtree: true, attributes: true })
    unmount = mountStudio('/libraries/news', [buildsStudio()])
    await expect.poll(() => document.querySelector('.studio-app-missing')).not.toBeNull()
    arriveApps()
    await expect.element(page.getByRole('textbox', { name: 'Address' })).toBeVisible()
    watching.disconnect()
    expect(tops.size).toBe(1)
  })

  it('offers the address the server suggests, in a click', async () => {
    const at = `${ADDRESS}/suggested`
    const studio = { apps: {}, suggested: at }
    serve(studio, at)
    unmount = mountStudio('/libraries/news', [buildsStudio()])
    await page.getByRole('button', { name: `Use ${at}` }).click()
    await expect.element(page.getByText(entry.samples[0]!.title!).first()).toBeVisible()
    expect(studio.apps).toEqual({ news: production(at) })
  })

  it('says why its app couldn’t be loaded', async () => {
    serve({ apps: { news: production('https://gone.example.com/curlytail') } })
    unmount = mountStudio('/libraries/news', [buildsStudio()])
    await expect.element(page.getByRole('heading', { name: 'Its app couldn’t be loaded' })).toBeVisible()
    await expect.element(page.getByText(/^The app at https:\/\/gone\.example\.com\/curlytail answered 404/)).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Try again' })).toBeVisible()
  })

  it('lists a library’s apps on its Settings, each with what’s installed there, and adds another', async () => {
    const at = `${ADDRESS}/settings`
    const studio = { apps: { news: production(at) } }
    serve(studio, at)
    unmount = mountStudio('/libraries/news/settings', [buildsStudio()])
    await expect.element(page.getByText('Edited with')).toBeVisible()
    await expect.element(page.getByText('a1b2c3d4e5f6')).toBeVisible()
    await page.getByRole('button', { name: 'Add an app' }).click()
    await page.getByRole('textbox', { name: 'Name' }).fill('Staging')
    await page.getByRole('textbox', { name: 'Address' }).fill('https://staging.example.com/curlytail')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect.element(page.getByText(/^Staging's app, at https:\/\/staging\.example\.com\/curlytail, couldn't be read/)).toBeVisible()
    expect(studio.apps.news).toEqual({
      apps: [
        { name: 'Production', address: at },
        { name: 'Staging', address: 'https://staging.example.com/curlytail' },
      ],
      edit: 'Production',
    })
  })
})
