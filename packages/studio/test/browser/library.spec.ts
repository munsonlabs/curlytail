import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { card, kit, mountStudio, serve } from './studioApp'

const stories = { id: 'stories', kit, samples: [{ id: 'one' }], widgets: [card] }
const inter = { file: 'inter.woff2', family: 'Inter', weight: '400', style: 'normal' }

let unmount = () => {}
afterEach(async () => {
  unmount()
  vi.unstubAllGlobals()
  await page.viewport(1280, 900)
})

describe('a library’s Theme and Samples pages, in a browser', () => {
  it('draws the library’s widgets in its look, and puts a font uploaded on its text', async () => {
    const [news] = serve([{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [card], fonts: { faces: [inter] } }])
    unmount = mountStudio('/libraries/news/theme', { app: stories })
    await expect.element(page.getByRole('heading', { name: 'Theme', level: 1 })).toBeVisible()
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
    await page.getByRole('button', { name: 'Text', exact: true }).click()
    await expect.poll(() => news!.vars?.['--w-font']).toBe('"Inter", system-ui, sans-serif')
    await page.getByRole('button', { name: 'Back to the kit’s' }).click()
    await expect.poll(() => news!.vars).toEqual({})
  })

  it('switches between the tokens and the widgets where there isn’t room for both', async () => {
    serve()
    await page.viewport(390, 800)
    unmount = mountStudio('/libraries/news/theme', { app: stories })
    await expect.element(page.getByPlaceholder('Find a token')).toBeVisible()
    await expect.element(page.getByText('Rail strike called off')).not.toBeVisible()
    await page.getByRole('radio', { name: 'Widgets (1)' }).click()
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
    await expect.element(page.getByPlaceholder('Find a token')).not.toBeVisible()
    await page.viewport(1280, 900)
    await expect.element(page.getByPlaceholder('Find a token')).toBeVisible()
    await expect.element(page.getByRole('radio', { name: 'Widgets (1)' })).not.toBeInTheDocument()
  })

  it('says why a feed didn’t load, and keeps samples pasted', async () => {
    const [news] = serve()
    unmount = mountStudio('/libraries/news/samples', { app: stories })
    await userEvent.type(page.getByLabelText('The feed’s address'), 'https://feed.example.com/items')
    await page.getByRole('button', { name: 'Load' }).click()
    await expect.element(page.getByText(/404/).first()).toBeVisible()
    await page.getByLabelText('Samples, as JSON').fill('[{ "id": "pasted", "type": "article" }]')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect.poll(() => news!.samples).toEqual({ list: [{ id: 'pasted', type: 'article' }] })
    await expect.element(page.getByRole('cell', { name: 'pasted' })).toBeVisible()
    await page.getByRole('button', { name: 'Use the kit’s' }).click()
    await expect.poll(() => news!.samples).toEqual({})
  })

  it('lists each sample by the id and kind its app says it keeps', async () => {
    serve()
    const entry = (sample: unknown) => (sample as { entry: { id: string; type: string } }).entry
    const nested = {
      ...stories,
      samples: [{ entry: { id: 'quay', type: 'video' } }],
      sampleKey: (s: unknown) => entry(s).id,
      sampleType: (s: unknown) => entry(s).type,
    }
    unmount = mountStudio('/libraries/news/samples', { app: nested })
    await expect.element(page.getByRole('cell', { name: 'quay' })).toBeVisible()
    await expect.element(page.getByRole('cell', { name: 'video' })).toBeVisible()
  })

  it('keeps the library’s feeds when samples are added beside theirs and saved', async () => {
    const feeds = [{ id: 'home', url: 'https://feed.example.com/home', label: 'Home' }]
    const [news] = serve([{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [card], samples: { feeds } }])
    const studioServer = globalThis.fetch
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) =>
      url === feeds[0]!.url ? Promise.resolve(Response.json([{ id: 'fed', type: 'article' }])) : studioServer(url, init),
    )
    unmount = mountStudio('/libraries/news/samples', { app: stories })
    await expect.element(page.getByRole('cell', { name: 'fed' })).toBeVisible()
    await page.getByLabelText('Samples, as JSON').fill('[{ "id": "fed", "type": "article" }, { "id": "pasted", "type": "article" }]')
    await page.getByRole('button', { name: 'Save' }).click()
    await expect.poll(() => news!.samples).toEqual({ feeds, list: [{ id: 'pasted', type: 'article' }] })
  })
})
