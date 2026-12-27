import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import ai from '@curlytail/ai/studio'
import layouts from '@curlytail/layouts/studio'
import { mountStudio, serve } from './studioApp'

let unmount: (() => void) | undefined
afterEach(async () => {
  unmount?.()
  vi.unstubAllGlobals()
  await page.viewport(1280, 900)
})

const quote = (): Definition => ({
  version: 2,
  id: 'quote',
  name: 'Quote',
  match: [{ path: 'type', op: 'equals', value: 'quote' }],
  root: { id: 'root', type: 'Text', props: { text: 'Words matter' } },
})
const home = (): LayoutDefinition => ({
  version: 1,
  id: 'home',
  name: 'Home',
  columns: 12,
  sections: [{ repeat: true, slots: [{ id: 'card', span: { md: 6 }, fill: { take: 1 } }] }],
})

// Where a part is on the page, unrounded: its top and its height.
const place = (element: Element | null | undefined) => {
  const { top, height } = element!.getBoundingClientRect()
  return { top, height }
}

// The library list held back until `arrive`, so the overview stays in its skeleton until then.
function holdLibraries() {
  const served = globalThis.fetch
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => (arrive = resolve))
  vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) => {
    if (new URL(String(url), location.origin).pathname === '/api/libraries') await arrived
    return served(url, init)
  })
  return arrive
}

// The AI module with its home ask box's code held back until `arrive`.
function holdHomeAsk() {
  let arrive = () => {}
  const arrived = new Promise<void>((resolve) => (arrive = resolve))
  const parts = { ...ai.parts, 'home-ask': async () => (await arrived, ai.parts!['home-ask']!()) }
  return { held: { ...ai, parts }, arrive }
}

describe('the AI’s ask boxes, in a browser', () => {
  it('asks on home in the library picked, and the overview adds the widgets the kit passes to its drafts, each with a sample', async () => {
    const widgets = vi.fn((_body: Record<string, unknown>) => ({
      widgets: [quote()],
      samples: [{ id: 'q1', type: 'quote', title: 'Words matter' }],
      note: 'A quote card.',
    }))
    const news = serve({ '/api/widgets': widgets })
    unmount = mountStudio('/')
    await page.getByRole('button', { name: /^Live scores/ }).click()
    await expect
      .element(page.getByRole('textbox', { name: 'What to ask for' }))
      .toHaveValue('A card for live football scores: both teams, the score, and the minute')
    await page.getByRole('textbox', { name: 'What to ask for' }).fill('A quote card')
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText('A quote card.')).toBeVisible()
    await expect.element(page.getByText('1 widget added (Quote), 1 sample to preview them with.')).toBeVisible()
    expect(widgets.mock.calls[0]![0]).toMatchObject({ prompt: 'A quote card', library: [{ id: 'card', name: 'Card' }] })
    await expect.poll(() => news.drafts.map((widget) => widget.id)).toEqual(['card', 'quote'])
    await expect.poll(() => news.samples?.list?.map((sample) => (sample as { id: string }).id)).toContain('q1')
    await page.getByRole('button', { name: 'Discard' }).click()
    await expect.poll(() => news.drafts.map((widget) => widget.id)).toEqual(['card'])
  })

  it.each([
    ['with an AI', { '/api/widgets': () => ({}) }],
    ['with none, offering to connect one in its foot', {}],
  ])('draws the overview’s ask box and starters where its skeleton stood, %s', async (_, answers) => {
    serve(answers)
    const arrive = holdLibraries()
    unmount = mountStudio('/libraries/news')
    await expect.element(page.getByLabelText('Loading the library')).toBeInTheDocument()
    const skeleton = document.querySelector('[aria-label="Loading the library"]')!
    const skeletonBox = place(skeleton.firstElementChild?.firstElementChild)
    const skeletonStarter = place(skeleton.firstElementChild?.lastElementChild?.firstElementChild)
    const askless: string[] = []
    const watching = new MutationObserver(() => {
      const drawn = !document.querySelector('[aria-label="Loading the library"]') && document.body.textContent?.includes('Harbour reopens')
      if (drawn && !page.getByRole('textbox', { name: 'What to ask for' }).query()) askless.push('the widgets drawn without the ask box')
    })
    watching.observe(document.body, { childList: true, subtree: true })
    arrive()
    const box = page.getByRole('textbox', { name: 'What to ask for' })
    await expect.element(box).toBeVisible()
    if (!Object.keys(answers).length) await expect.element(page.getByRole('button', { name: 'Connect an AI' })).toBeVisible()
    expect(place(box.element().closest('form'))).toEqual(skeletonBox)
    expect(place(page.getByRole('button', { name: /^Live scores/ }).element())).toEqual(skeletonStarter)
    await expect.element(page.getByText('Harbour reopens')).toBeVisible()
    watching.disconnect()
    expect(askless).toEqual([])
  })

  it.each([
    ['on a screen', 1280],
    ['on a phone', 414],
  ])(
    'keeps home’s ask box’s room while its code comes in, drawn where its skeleton stood, the libraries under it not moving, %s',
    async (_, width) => {
      await page.viewport(width, 900)
      serve()
      const { held, arrive } = holdHomeAsk()
      unmount = mountStudio('/', [], held)
      await expect.element(page.getByLabelText('Loading the ask box')).toBeInTheDocument()
      await expect.element(page.getByRole('link', { name: 'News' })).toBeVisible()
      const skeleton = page.getByLabelText('Loading the ask box').element()
      const skeletonPlaces = [skeleton, skeleton.firstElementChild, skeleton.lastElementChild?.firstElementChild].map(place)
      const libraries = () => place(document.querySelector('.home-libraries'))
      const before = libraries()
      arrive()
      await expect.element(page.getByRole('textbox', { name: 'What to ask for' })).toBeVisible()
      await expect.element(page.getByRole('button', { name: /^Live scores/ })).toBeVisible()
      expect(page.getByLabelText('Loading the ask box').query()).toBeNull()
      const box = page.getByRole('textbox', { name: 'What to ask for' }).element().closest('form')
      const starter = page.getByRole('button', { name: /^Live scores/ }).element()
      expect([document.querySelector('.home-ask'), box, starter].map(place)).toEqual(skeletonPlaces)
      expect(libraries()).toEqual(before)
    },
  )

  it('changes the layout open in the layout editor through its own apply, so it undoes', async () => {
    const changed = { ...home(), sections: [{ repeat: true, slots: [{ id: 'card', span: { md: 12 }, fill: { take: 1 } }] }] }
    const news = serve({ '/api/layout': () => ({ layout: changed, note: 'One across.' }) })
    news.layouts = [home()]
    unmount = mountStudio('/layouts/news/home', [layouts])
    await page.getByRole('button', { name: 'Ask AI' }).click()
    await expect.element(page.getByRole('button', { name: 'Ask AI' })).toHaveAttribute('aria-expanded', 'true')
    await page.getByRole('textbox', { name: 'What to ask for' }).fill('One across')
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText('One across.')).toBeVisible()
    await expect.element(page.getByText('1 slot changed.')).toBeVisible()
    await expect.poll(() => news.layouts?.[0]?.sections[0]!.slots[0]!.span).toEqual({ md: 12 })
    await userEvent.keyboard('{Escape}')
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    await expect.poll(() => news.layouts?.[0]?.sections[0]!.slots[0]!.span).toEqual({ md: 6 })
  })

  it('offers no Ask AI in the layout editor without an AI that makes layouts', async () => {
    const news = serve({})
    news.layouts = [home()]
    unmount = mountStudio('/layouts/news/home', [layouts])
    await expect.element(page.getByRole('textbox', { name: "The layout's name" })).toBeVisible()
    expect(page.getByRole('button', { name: 'Ask AI' }).query()).toBeNull()
  })

  it('asks for a new layout on the Layouts page, and is there only where the layouts module gives it a place', async () => {
    const news = serve({ '/api/layout': () => ({ layout: home(), note: 'A grid.' }) })
    unmount = mountStudio('/libraries/news/layouts', [layouts])
    await page.getByRole('button', { name: /^A list/ }).click()
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText('Layout added (Home).')).toBeVisible()
    await expect.poll(() => news.layouts?.map((layout) => layout.id)).toEqual(['home'])
    unmount()
    unmount = mountStudio('/libraries/news')
    await expect.element(page.getByRole('textbox', { name: 'What to ask for' })).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Layouts' })).not.toBeInTheDocument()
  })

  it('makes a sample for a widget with none on its card, asked again until it’s one the widget draws, saved, and discarded from its toast', async () => {
    const sample = vi
      .fn((_body: Record<string, unknown>) => ({ sample: { id: 'q1', type: 'quote' }, note: 'A quote.' }))
      .mockReturnValueOnce({ sample: { id: 's1', type: 'quote' }, note: 'A quote.' })
    const news = serve({ '/api/sample': sample })
    news.drafts = [...news.drafts, quote()]
    unmount = mountStudio('/libraries/news')
    await page.getByRole('button', { name: 'Generate a sample' }).click()
    await expect.poll(() => news.samples?.list?.map((each) => (each as { id: string }).id)).toEqual(['s1', 'q1'])
    expect(sample.mock.calls[0]![0]).toMatchObject({ definition: { id: 'quote' }, library: [{ id: 'card' }, { id: 'quote' }] })
    expect(sample.mock.calls[1]![0]).toMatchObject({ attempt: { problems: ['Another sample has the id "s1": give it a new one.'] } })
    await expect.element(page.getByText('Words matter')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Generate a sample' })).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Discard' }).click()
    await expect.poll(() => JSON.stringify(news.samples)).not.toContain('q1')
  })

  it('marks new widgets waiting on their cards, asks nothing more till they’re kept or discarded, and asks before leaving', async () => {
    const news = serve({ '/api/widgets': () => ({ widgets: [quote()], samples: [{ id: 'q1', type: 'quote', title: 'Words matter' }] }) })
    unmount = mountStudio('/libraries/news')
    await page.getByRole('textbox', { name: 'What to ask for' }).fill('A quote card')
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText('Not kept yet')).toBeVisible()
    await expect.element(page.getByText('Keep or discard what’s waiting below to ask again.')).toBeVisible()
    await page.getByRole('button', { name: 'Card', exact: true }).click()
    await expect.element(page.getByRole('dialog', { name: 'Keep what the AI made?' })).toBeVisible()
    await page.getByRole('button', { name: 'Stay' }).click()
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(page.getByText('Not kept yet')).toBeVisible()
    await page.getByRole('button', { name: 'Card', exact: true }).click()
    await page.getByRole('button', { name: 'Discard and leave' }).click()
    await expect.poll(() => news.drafts.map((widget) => widget.id)).toEqual(['card'])
    await expect.element(page.getByRole('button', { name: 'Ask AI' })).toBeVisible()
  })

  it('stands a busy card in at the end of the overview’s while new widgets are made, gone once they land', async () => {
    let letGo = () => {}
    const held = new Promise(
      (resolve) => (letGo = () => resolve({ widgets: [quote()], samples: [{ id: 'q1', type: 'quote', title: 'Words matter' }] })),
    )
    serve({ '/api/widgets': () => held })
    unmount = mountStudio('/libraries/news')
    await page.getByRole('textbox', { name: 'What to ask for' }).fill('A quote card')
    await page.getByRole('button', { name: /^Generate/ }).click()
    const making = page.getByText('Making a widget…')
    await expect.element(making).toBeVisible()
    expect(making.element().closest('[aria-busy="true"]')).toBeTruthy()
    letGo()
    await expect.element(page.getByText('Not kept yet')).toBeVisible()
    await expect.element(making).not.toBeInTheDocument()
  })

  it('gives a prompt that didn’t go back to the box it was asked in, to change and send again', async () => {
    serve({ '/api/widgets': () => ({ widgets: [{ id: 'card', version: 2, root: { id: 'root', type: 'Nowhere' } }] }) })
    unmount = mountStudio('/libraries/news')
    await page.getByRole('textbox', { name: 'What to ask for' }).fill('A quote card')
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText(/^Gave up after 3 tries:/)).toBeVisible()
    await expect.element(page.getByRole('textbox', { name: 'What to ask for' })).toHaveValue('A quote card')
  })

  it('asks for another take on a new layout, the one waiting discarded first', async () => {
    const asked = vi.fn((_body: Record<string, unknown>) => ({ layout: home(), note: 'A grid.' }))
    const news = serve({ '/api/layout': asked })
    unmount = mountStudio('/libraries/news/layouts', [layouts])
    await page.getByRole('textbox', { name: 'What to ask for' }).fill('The top story big')
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText('Layout added (Home).')).toBeVisible()
    await page.getByRole('button', { name: 'Try another' }).click()
    await expect.poll(() => asked.mock.calls.length).toBe(2)
    expect(asked.mock.calls[1]![0].prompt).toMatch(/^The top story big\n\n\(Another take/)
    await expect.element(page.getByText('Discarded')).toBeVisible()
    await expect.poll(() => news.layouts?.map((layout) => layout.id)).toEqual(['home'])
  })
})
