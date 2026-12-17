import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import { defineModule } from '@curlytail/editor/host'
import { card, kit, mountStudio, scores, serve } from './studioApp'

const stories = { id: 'stories', kit, samples: [{ id: 'one' }], widgets: [card, scores] }

let unmount = () => {}
afterEach(() => {
  unmount()
  vi.unstubAllGlobals()
})

describe('home and a library’s overview, in a browser', () => {
  it('lists every library, drawn by its first widget, with each module’s part on its card', async () => {
    serve([
      { id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [card] },
      { id: 'sport', name: 'Sport', createdAt: '2026-02-01T00:00:00.000Z', drafts: [] },
    ])
    const Said = defineComponent({
      props: ['library'],
      render(this: { library: string }) {
        return h('span', `Live: ${this.library}`)
      },
    })
    unmount = mountStudio('/', { modules: [defineModule({ name: 'releases', parts: { 'library-card': async () => Said } })], app: stories })
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
    await expect.element(page.getByText('Live: news')).toBeVisible()
    await expect.element(page.getByText('Live: sport')).toBeVisible()
    await expect.element(page.getByText('No widgets yet')).toBeVisible()
    const names = () => [...document.querySelectorAll('.library-card-name')].map((name) => name.textContent)
    expect(names()).toEqual(['Sport', 'News'])
    await page.getByRole('radio', { name: 'Name' }).click()
    await expect.poll(names).toEqual(['News', 'Sport'])
  })

  it('makes a new library’s id from its name, refuses one that’s taken, and opens the one made on its overview', async () => {
    const libraries = serve()
    unmount = mountStudio('/', { app: stories })
    await page.getByRole('button', { name: 'New library' }).first().click()
    await userEvent.type(page.getByLabelText('Name'), 'News')
    await expect.element(page.getByLabelText('Id')).toHaveValue('news')
    await expect.element(page.getByText('There’s already a library “news”: pick another id.')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Create' })).toBeDisabled()
    await userEvent.type(page.getByLabelText('Name'), ' Weekend')
    await expect.element(page.getByLabelText('Id')).toHaveValue('news-weekend')
    await page.getByRole('button', { name: 'Create' }).click()
    await expect.element(page.getByRole('heading', { name: 'News Weekend', level: 1 })).toBeVisible()
    expect(libraries.find((library) => library.id === 'news-weekend')?.drafts.map((widget) => widget.id)).toEqual(['card', 'scores'])
  })

  it('draws each draft as a card, and opens the editor on the one clicked', async () => {
    serve()
    unmount = mountStudio('/libraries/news', { app: stories })
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
    await page.getByRole('button', { name: 'Card' }).click()
    await expect.element(page.getByRole('link', { name: 'News’s widgets' })).toBeVisible()
  })

  it('adds what the library hasn’t got of the template, and keeps what it has', async () => {
    const libraries = serve()
    unmount = mountStudio('/libraries/news', { app: stories })
    await page.getByRole('button', { name: 'Apply template' }).click()
    await expect.element(page.getByText('Full time')).toBeVisible()
    expect(libraries[0]!.drafts.map((widget) => widget.id)).toEqual(['card', 'scores'])
    await expect.element(page.getByRole('button', { name: 'Apply template' })).not.toBeInTheDocument()
  })

  it('draws home before the app is in, and a library’s overview in its shape under the header until it is', async () => {
    serve()
    let arrive = (_app: typeof stories) => {}
    const app = () => new Promise<typeof stories>((resolve) => (arrive = resolve))
    unmount = mountStudio('/', { app })
    await page.getByRole('link', { name: 'News' }).click()
    await expect.element(page.getByRole('heading', { name: 'News', level: 1 })).toBeVisible()
    await expect.element(page.getByLabelText('Loading the library')).toBeInTheDocument()
    arrive(stories)
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
  })

  it('draws an overview as it was left, coming back to it, then brings it up to date', async () => {
    const libraries = serve()
    unmount = mountStudio('/libraries/news', { app: stories })
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
    await page.getByRole('link', { name: 'Every library' }).click()
    await expect.element(page.getByRole('heading', { name: 'Libraries 1' })).toBeVisible()
    libraries[0]!.drafts = [card, scores]
    await page.getByRole('link', { name: 'News' }).click()
    expect(document.querySelector('[aria-label="Loading the library"]')).toBeNull()
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
    await expect.element(page.getByText('Full time')).toBeVisible()
  })

  it('makes a new widget from the overview, saved with the library’s drafts, and opens the editor on it', async () => {
    const [news] = serve()
    unmount = mountStudio('/libraries/news', { app: stories })
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
    await page.getByRole('button', { name: 'New', exact: true }).click()
    await page.getByRole('textbox', { name: 'Name' }).fill('Scores')
    await page.getByRole('button', { name: 'Create' }).click()
    await expect.poll(() => news!.drafts.map((draft) => draft.id)).toEqual(['card', 'scores'])
    await expect.element(page.getByRole('button', { name: 'Widgets' })).toHaveTextContent('Scores')
  })
})
