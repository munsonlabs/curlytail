import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import type { Definition, Kit } from '@curlytail/core'
import { defineModule } from '@curlytail/editor/host'
import { card, kit, mountStudio, scores, serve } from './studioApp'

const stories = { id: 'stories', kit, samples: [{ id: 'one' }], widgets: [card, scores] }

// Since the drafts were saved, the kit has retired Text, and renamed Button's `activeLabel` to `pressedLabel`.
function kitMovedOn(): Kit {
  const { activeLabel, ...rest } = kit.blocks.Button!.props
  const Button = { ...kit.blocks.Button!, props: { ...rest, pressedLabel: { ...activeLabel!, renamedFrom: 'activeLabel' } } }
  return { ...kit, blocks: { ...kit.blocks, Text: { ...kit.blocks.Text!, retired: true }, Button } }
}
const save: Definition = { version: 2, id: 'save', name: 'Save', root: { id: 'go', type: 'Button', props: { label: 'Save', activeLabel: 'Saved' } } }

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

  it('asks where a new library’s app is, offering one, and starts it from the template of the app installed there', async () => {
    const libraries = serve()
    const OFFERED = 'https://app.example.com/curlytail'
    const named = vi.fn(async () => ({}))
    const apps = defineModule({
      name: 'builds',
      provides: () => ({
        app: fakeAppService({
          offeredAddress: () => OFFERED,
          appAt: async (address: string) =>
            address === OFFERED ? { id: 'stories', name: 'Stories', label: '5.20', kit, widgets: [scores] } : undefined,
          problemAt: (address: string) => (address === OFFERED ? undefined : `Nothing answered at ${address}.`),
          setAddress: named,
        }),
      }),
    })
    unmount = mountStudio('/', { modules: [apps], app: stories })
    await page.getByRole('button', { name: 'New library' }).first().click()
    await expect.element(page.getByLabelText('Its app')).toHaveValue(OFFERED)
    await expect.element(page.getByText('Stories 5.20 is installed there.')).toBeVisible()
    await expect.element(page.getByText('1 widget to change and add to.')).toBeVisible()
    await page.getByLabelText('Its app').fill('https://elsewhere.example.com')
    await expect.element(page.getByText('Nothing answered at https://elsewhere.example.com.')).toBeVisible()
    await userEvent.type(page.getByLabelText('Name'), 'Weekend')
    await expect.element(page.getByRole('button', { name: 'Create' })).toBeDisabled()
    await page.getByLabelText('Its app').fill(`${OFFERED}/`)
    await expect.element(page.getByText('Stories 5.20 is installed there.')).toBeVisible()
    await page.getByRole('button', { name: 'Create' }).click()
    await expect.element(page.getByRole('heading', { name: 'Weekend', level: 1 })).toBeVisible()
    expect(named).toHaveBeenCalledWith('weekend', OFFERED)
    expect(libraries.find((library) => library.id === 'weekend')?.drafts.map((widget) => widget.id)).toEqual(['scores'])
  })

  it('opens a library made though starting it failed, saying so, as Create again would find it taken', async () => {
    serve()
    const apps = defineModule({
      name: 'builds',
      provides: () => ({
        app: fakeAppService({
          appAt: async () => ({ id: 'stories', name: 'Stories', kit, widgets: [scores] }),
          setAddress: async () => {
            throw new Error('The app’s address wasn’t saved.')
          },
        }),
      }),
    })
    unmount = mountStudio('/', { modules: [apps], app: stories })
    await page.getByRole('button', { name: 'New library' }).first().click()
    await page.getByLabelText('Its app').fill('https://app.example.com/curlytail')
    await userEvent.type(page.getByLabelText('Name'), 'Weekend')
    await page.getByRole('button', { name: 'Create' }).click()
    await expect.element(page.getByText('Weekend is made, but starting it failed')).toBeVisible()
    await expect.element(page.getByRole('heading', { name: 'Weekend', level: 1 })).toBeVisible()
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

  it('lists the drafts on blocks the kit has retired, each opening the editor on its block', async () => {
    serve([{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [card, save] }])
    unmount = mountStudio('/libraries/news', { app: { ...stories, kit: kitMovedOn() } })
    await page.getByRole('button', { name: '1 uses a retired block' }).click()
    await page.getByRole('menuitem', { name: /Card: Text/ }).click()
    await expect.element(page.getByRole('button', { name: 'Widgets' })).toHaveTextContent('Card')
    await expect.poll(() => document.querySelector('.selection-frame-tag-detail')?.textContent).toBe('words')
  })

  it('brings the drafts up to the kit, saying what it changed, and offers it only while there’s something to change', async () => {
    const [news] = serve([{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [card, save] }])
    unmount = mountStudio('/libraries/news', { app: { ...stories, kit: kitMovedOn() } })
    await page.getByRole('button', { name: 'Update to the kit' }).click()
    await expect.element(page.getByText('Made 1 change to bring the drafts up to the kit')).toBeVisible()
    await expect.element(page.getByText('Save: Button\'s "activeLabel" is "pressedLabel"')).toBeVisible()
    await expect.poll(() => news!.drafts[1]!.root.props).toEqual({ label: 'Save', pressedLabel: 'Saved' })
    await expect.element(page.getByRole('button', { name: 'Update to the kit' })).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: '1 uses a retired block' })).toBeVisible()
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
