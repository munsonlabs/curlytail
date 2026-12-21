import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import type { Definition, Kit } from '@curlytail/core'
import { copyFromTemplate } from '@curlytail/core/editing'
import { defineModule, useHost } from '@curlytail/editor/host'
import { fakeAppService } from '../fakeAppService'
import { card, hold, kit, mountStudio, scores, serve, undoOnToast, watchBoxes } from './studioApp'

const stories = { id: 'stories', kit, samples: [{ id: 'one' }], widgets: [card, scores] }
// The card as a later build of the app has it.
const cardRewritten: Definition = { ...card, root: { ...card.root, props: { text: 'Rail strike over' } } }

// Since the drafts were saved, the kit has retired Text, and renamed Button's `activeLabel` to `pressedLabel`.
function kitMovedOn(): Kit {
  const { activeLabel, ...rest } = kit.blocks.Button!.props
  const Button = { ...kit.blocks.Button!, props: { ...rest, pressedLabel: { ...activeLabel!, renamedFrom: 'activeLabel' } } }
  return { ...kit, blocks: { ...kit.blocks, Text: { ...kit.blocks.Text!, retired: true }, Button } }
}
const save: Definition = { version: 2, id: 'save', name: 'Save', root: { id: 'go', type: 'Button', props: { label: 'Save', activeLabel: 'Saved' } } }

// A module whose `home-ask` part's code is held back until `arrive`: a box as tall as `room` says, once it’s in, for
// whoever can change the libraries.
function heldAsk() {
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => (arrive = resolve))
  const room = { height: 0 }
  const Ask = defineComponent({
    setup() {
      const host = useHost()
      return () => (host.access.can('editor') ? h('section', { style: { height: `${room.height}px` } }, 'Ask here') : null)
    },
  })
  const asks = defineModule({ name: 'asks', parts: { 'home-ask': async () => (await arrived, Ask) } })
  return { asks, arrive, room }
}
// A module whose `library-pills` part reads what it says before it's drawn, held back until `arrive`: two pills, too
// long for a phone's width side by side.
function heldPills() {
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => (arrive = resolve))
  const Pills = defineComponent({
    async setup() {
      await arrived
      return () => [h('span', 'Live since 3 March, release 12'), h('span', 'Installed: Example 5.20.1')]
    },
  })
  return { pills: defineModule({ name: 'live', parts: { 'library-pills': async () => Pills } }), arrive }
}
const top = (selector: string) => document.querySelector(selector)!.getBoundingClientRect().top

let unmount = () => {}
afterEach(async () => {
  unmount()
  vi.unstubAllGlobals()
  await page.viewport(1280, 900)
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

  it('keeps a module’s home-ask part’s room from the first paint while its code comes in, the libraries not moving when it arrives', async () => {
    serve()
    const { asks, arrive, room } = heldAsk()
    unmount = mountStudio('/', { modules: [asks], app: stories })
    await expect.element(page.getByLabelText('Loading the ask box')).toBeInTheDocument()
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    room.height = page.getByLabelText('Loading the ask box').element().getBoundingClientRect().height
    const before = top('.home-libraries')
    arrive()
    await expect.element(page.getByText('Ask here')).toBeVisible()
    expect(page.getByLabelText('Loading the ask box').query()).toBeNull()
    expect(top('.home-libraries')).toBe(before)
  })

  it.each([
    ['on a screen', 1280],
    ['on a phone', 414],
  ])('keeps the studio’s mark’s room while its branding is read, nothing under it moving when it’s drawn, %s', async (_, width) => {
    await page.viewport(width, 900)
    localStorage.removeItem('curlytail-branding-logo')
    serve()
    const arriveSettings = hold('/api/settings')
    unmount = mountStudio('/', { app: stories })
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    const mark = document.querySelector<HTMLElement>('.home-mark')!
    expect(mark.querySelector('.app-mark-unknown')).not.toBeNull()
    const before = { mark: mark.offsetHeight, libraries: top('.home-libraries') }
    arriveSettings()
    await expect.poll(() => mark.querySelector('svg')).not.toBeNull()
    expect({ mark: mark.offsetHeight, libraries: top('.home-libraries') }).toEqual(before)
  })

  it('keeps a logo of the studio’s own its room while it’s cleaned, in every state the mark is in until it’s drawn', async () => {
    localStorage.removeItem('curlytail-branding-logo')
    serve(undefined, { branding: { logo: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>' } })
    const arriveSettings = hold('/api/settings')
    unmount = mountStudio('/', { app: stories })
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    const mark = document.querySelector<HTMLElement>('.home-mark')!
    const box = () => `${mark.offsetWidth}x${mark.offsetHeight}`
    const boxes = new Set([box()])
    const watching = new MutationObserver(() => boxes.add(box()))
    watching.observe(mark, { childList: true, subtree: true })
    arriveSettings()
    await expect.poll(() => mark.querySelector('svg')).not.toBeNull()
    watching.disconnect()
    expect([...boxes]).toEqual(['44x44'])
  })

  it('keeps no room on home where no module asks there, or for a viewer, who can’t', async () => {
    serve()
    unmount = mountStudio('/', { app: stories })
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    expect(getComputedStyle(document.querySelector('.home-asking')!).display).toBe('none')
    unmount()
    serve(undefined, {}, { person: 'kit@example.com', role: 'viewer', admin: false, roles: true })
    unmount = mountStudio('/', { modules: [heldAsk().asks], app: stories })
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    expect(page.getByLabelText('Loading the ask box').query()).toBeNull()
    expect(getComputedStyle(document.querySelector('.home-asking')!).display).toBe('none')
  })

  it('keeps no room for a viewer where roles are on, the cards never moving once they’re drawn', async () => {
    serve(undefined, {}, { person: 'kit@example.com', role: 'viewer', admin: false, roles: true })
    const arriveSummary = hold('/api/libraries/summary')
    const { asks, arrive } = heldAsk()
    const tops = new Set<number>()
    const watching = new MutationObserver(() => {
      const card = document.querySelector('.library-card')
      if (card) tops.add(card.getBoundingClientRect().top)
    })
    watching.observe(document.body, { childList: true, subtree: true, attributes: true })
    unmount = mountStudio('/', { modules: [asks], app: stories })
    await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
    arrive()
    arriveSummary()
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
    watching.disconnect()
    expect(page.getByLabelText('Loading the ask box').query()).toBeNull()
    expect(getComputedStyle(document.querySelector('.home-asking')!).display).toBe('none')
    expect(tops.size).toBe(1)
  })

  it.each([
    ['on a screen', 1280],
    ['on a phone', 414],
  ])('keeps no room in a studio with no libraries yet, where there’s none to ask in, nothing moving once drawn, %s', async (_, width) => {
    await page.viewport(width, 900)
    serve([])
    const arriveSummary = hold('/api/libraries/summary')
    const { asks } = heldAsk()
    const tops = new Set<number>()
    const watching = new MutationObserver(() => {
      const libraries = document.querySelector('.home-libraries')
      if (libraries) tops.add(libraries.getBoundingClientRect().top)
    })
    watching.observe(document.body, { childList: true, subtree: true, attributes: true })
    unmount = mountStudio('/', { modules: [asks], app: stories })
    await expect.element(page.getByLabelText('Loading the libraries')).toBeInTheDocument()
    arriveSummary()
    await expect.element(page.getByText('No libraries yet')).toBeVisible()
    watching.disconnect()
    expect(page.getByLabelText('Loading the ask box').query()).toBeNull()
    expect(getComputedStyle(document.querySelector('.home-asking')!).display).toBe('none')
    expect(tops.size).toBe(1)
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
    expect(libraries[0]!.drafts[1]).toEqual(copyFromTemplate(scores))
    await expect.element(page.getByRole('button', { name: 'Apply template' })).not.toBeInTheDocument()
  })

  it('marks a copy whose template widget a new build has changed, counts it, and updates one left as it was in a click', async () => {
    const libraries = serve([{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [copyFromTemplate(card), scores] }])
    unmount = mountStudio('/libraries/news', { app: { ...stories, widgets: [cardRewritten, scores] } })
    await expect.element(page.getByText('Template updated')).toBeVisible()
    await expect.element(page.getByText('1 template update')).toBeVisible()
    await page.getByRole('button', { name: 'Update', exact: true }).click()
    await expect.element(page.getByText('Rail strike over')).toBeVisible()
    expect(libraries[0]!.drafts).toEqual([copyFromTemplate(cardRewritten), scores])
    await expect.element(page.getByText('Template updated')).not.toBeInTheDocument()
    await expect.element(page.getByText('1 template update')).not.toBeInTheDocument()
  })

  it('puts a copy updated to the template back as it was, with Undo on the toast', async () => {
    const libraries = serve([{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [copyFromTemplate(card), scores] }])
    unmount = mountStudio('/libraries/news', { app: { ...stories, widgets: [cardRewritten, scores] } })
    await page.getByRole('button', { name: 'Update', exact: true }).click()
    await expect.poll(() => libraries[0]!.drafts).toEqual([copyFromTemplate(cardRewritten), scores])
    await undoOnToast('Updated Card to the template’s')
    await expect.poll(() => libraries[0]!.drafts).toEqual([copyFromTemplate(card), scores])
    await expect.element(page.getByText('Template updated')).toBeVisible()
  })

  it('marks an edited copy without offering Update, and says once of a copy whose template widget is gone', async () => {
    const edited = { ...copyFromTemplate(card), name: 'Our card' }
    serve([{ id: 'news', name: 'News', createdAt: '2026-01-01T00:00:00.000Z', drafts: [edited, copyFromTemplate(scores)] }])
    unmount = mountStudio('/libraries/news', { app: { ...stories, widgets: [cardRewritten] } })
    await expect.element(page.getByText('Template updated')).toBeVisible()
    await expect.element(page.getByText('No longer in the template')).toBeVisible()
    await expect.element(page.getByText('1 template update')).toBeVisible()
    expect(page.getByRole('button', { name: 'Update', exact: true }).query()).toBeNull()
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

  it.each([
    ['on a screen', 1280],
    ['on a phone', 414],
  ])('draws a library’s overview with nothing moving as its app and its pills come in, the pills together on one line, %s', async (_, width) => {
    await page.viewport(width, 900)
    serve()
    let arriveApp = (_app: typeof stories) => {}
    const app = () => new Promise<typeof stories>((resolve) => (arriveApp = resolve))
    const { pills, arrive } = heldPills()
    const watching = watchBoxes('[data-head-bar], .page-hero h1, .overview-group')
    unmount = mountStudio('/libraries/news', { modules: [pills], app })
    await expect.element(page.getByLabelText('Loading the library')).toBeInTheDocument()
    arriveApp(stories)
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
    arrive()
    await expect.element(page.getByText('Installed: Example 5.20.1')).toBeVisible()
    await new Promise(requestAnimationFrame)
    expect(watching.stop()).toEqual([])
    const lineOf = (words: string) => page.getByText(words).element().getBoundingClientRect().top
    expect(lineOf('Installed: Example 5.20.1')).toBe(lineOf('Live since 3 March, release 12'))
    expect(document.querySelector('.overview-pills-row')!.getBoundingClientRect().right).toBeLessThanOrEqual(innerWidth)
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
