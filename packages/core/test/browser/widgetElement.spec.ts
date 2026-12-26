import { page } from 'vite-plus/test/browser'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test'
import type { TrackEvent } from '@curlytail/core'
import { defineWidgetElement } from '@curlytail/core/element'
import { indexFor, inPage, kit, PUBLISHED, serve, shop, STYLESHEET } from './fixtures/published/library'

type WidgetElement = HTMLElement & { data?: unknown; context?: unknown }

const kettle = { id: 'p2', kind: 'product', title: 'Kettle' }
let asked: string[] = []

const rootOf = (element: Element) => (element.shadowRoot ?? element).querySelector<HTMLElement>('.w-root')

beforeAll(() => {
  ;({ asked } = serve())
  defineWidgetElement({ kit, indexFor, stylesheet: STYLESHEET })
})
afterEach(() => {
  localStorage.clear()
  document.body.replaceChildren()
  document.head.querySelectorAll('style[data-test], link[rel="stylesheet"]').forEach((element) => element.remove())
  shop.open.mockClear()
})

function withPageStyle(css: string): void {
  const style = Object.assign(document.createElement('style'), { textContent: css })
  style.dataset.test = ''
  document.head.append(style)
}

describe('<curlytail-widget>', () => {
  it('draws the widget it names in an open shadow root, its data the JSON inside it, with the styles given', async () => {
    const element = inPage<WidgetElement>(
      `<curlytail-widget library="shop" widget="product-card"><script type="application/json">${JSON.stringify(kettle)}</script></curlytail-widget>`,
    )
    await expect.poll(() => element.shadowRoot?.textContent).toContain('Kettle')
    expect(element.shadowRoot!.mode).toBe('open')
    expect(rootOf(element)!.getAttribute('part')).toBe('widget')
    await expect.poll(() => getComputedStyle(rootOf(element)!).color).toBe('rgb(4, 5, 6)')
  })

  it('draws its pictures at once and first when it says it’s eager, on the first screen, else lazily', async () => {
    const photographed = { ...kettle, photo: `${location.origin}/kettle.jpg` }
    const pictureIn = async (html: string) => {
      const element = inPage<WidgetElement>(html)
      element.data = photographed
      await expect.poll(() => element.shadowRoot?.querySelector('img')).toBeTruthy()
      const img = element.shadowRoot!.querySelector('img')!
      return [img.getAttribute('loading'), img.getAttribute('fetchpriority')]
    }
    expect(await pictureIn('<curlytail-widget library="shop" widget="product-card" eager></curlytail-widget>')).toEqual(['eager', 'high'])
    expect(await pictureIn('<curlytail-widget library="shop" widget="product-card"></curlytail-widget>')).toEqual(['lazy', null])
  })

  it('draws a widget built on the library’s components, loading them with it', async () => {
    const element = inPage<WidgetElement>('<curlytail-widget library="shop"></curlytail-widget>')
    element.data = { id: 'd1', kind: 'deal', title: 'Two for one' }
    await expect.poll(() => element.shadowRoot?.textContent).toContain('Two for one')
  })

  it('stands a skeleton in while its widget loads, and leaves nothing when no widget takes its data', async () => {
    const element = inPage<WidgetElement>('<curlytail-widget library="shop"></curlytail-widget>')
    element.data = { kind: 'nothing-draws-this' }
    await expect.poll(() => element.shadowRoot?.querySelector('[data-skeleton] .w-skeleton')).toBeTruthy()
    await expect.poll(() => element.shadowRoot?.querySelector('[data-skeleton]')).toBeNull()
    expect(rootOf(element)).toBeNull()
  })

  it('stands its skeleton as tall as the widget drew at that width on an earlier visit', async () => {
    const kept = `curlytail-heights:${PUBLISHED}/slow/index.json`
    localStorage.setItem(kept, JSON.stringify({ 'product-card': { 400: 222 } }))
    const served = globalThis.fetch
    vi.stubGlobal('fetch', (url: string | URL) => (String(url).includes('/slow/') ? new Promise(() => {}) : served(url)))
    try {
      const element = inPage<WidgetElement>('<curlytail-widget library="slow" widget="product-card"></curlytail-widget>', '400px')
      await expect.poll(() => element.shadowRoot?.querySelector<HTMLElement>('.w-skeleton')?.style.height).toBe('222px')
    } finally {
      vi.stubGlobal('fetch', served)
    }
  })

  it('draws the widget its data matches when it names none, again when its data changes', async () => {
    const element = inPage<WidgetElement>('<curlytail-widget library="shop"></curlytail-widget>')
    element.data = kettle
    await expect.poll(() => element.shadowRoot?.textContent).toContain('Kettle')
    element.data = { ...kettle, title: 'Teapot' }
    await expect.poll(() => element.shadowRoot?.textContent).toContain('Teapot')
  })

  it('keeps the page’s styles and its inherited font out, and takes its look from ::part(widget)', async () => {
    withPageStyle(
      'p { color: rgb(200, 0, 0) !important } * { letter-spacing: 9px } body { font-style: italic } curlytail-widget::part(widget) { --w-accent: rgb(7, 8, 9) }',
    )
    const element = inPage<WidgetElement>('<curlytail-widget library="shop" widget="product-card"></curlytail-widget>')
    element.data = kettle
    await expect.poll(() => rootOf(element)).toBeTruthy()
    expect(getComputedStyle(element.shadowRoot!.querySelector('p')!).color).not.toBe('rgb(200, 0, 0)')
    expect(getComputedStyle(rootOf(element)!).letterSpacing).toBe('normal')
    expect(getComputedStyle(rootOf(element)!).fontStyle).toBe('normal')
    expect(getComputedStyle(rootOf(element)!).getPropertyValue('--w-accent').trim()).toBe('rgb(7, 8, 9)')
  })

  it('tells the page before an action runs, cancelably, and what the track hears', async () => {
    const element = inPage<WidgetElement>('<curlytail-widget library="shop" widget="product-card"></curlytail-widget>')
    element.data = kettle
    const actions: string[] = []
    const tracked: string[] = []
    const hear = (event: Event) => actions.push((event as CustomEvent<{ action: string }>).detail.action)
    document.body.addEventListener('curlytail-action', hear)
    element.addEventListener('curlytail-track', (event) => tracked.push((event as CustomEvent<TrackEvent>).detail.type))
    await expect.poll(() => element.shadowRoot?.textContent).toContain('Kettle')

    await page.elementLocator(rootOf(element)!.querySelector('[data-node-id="card"]')!).click()
    expect(actions).toEqual(['shop.open'])
    expect(shop.open).toHaveBeenCalledTimes(1)
    expect(tracked).toContain('action')

    element.addEventListener('curlytail-action', (event) => event.preventDefault(), { once: true })
    await page.elementLocator(rootOf(element)!.querySelector('[data-node-id="card"]')!).click()
    expect(shop.open).toHaveBeenCalledTimes(1)
    document.body.removeEventListener('curlytail-action', hear)
  })

  it('draws in the page with light, its stylesheet added to the page once', async () => {
    const first = inPage<WidgetElement>('<curlytail-widget light library="shop" widget="product-card"></curlytail-widget>')
    const second = inPage<WidgetElement>('<curlytail-widget light library="shop" widget="product-card"></curlytail-widget>')
    first.data = second.data = kettle
    await expect.poll(() => first.textContent).toContain('Kettle')
    expect(first.shadowRoot).toBeNull()
    expect(document.head.querySelectorAll(`link[href="${STYLESHEET}"]`)).toHaveLength(1)
    await expect.poll(() => rootOf(second)).toBeTruthy()
  })

  it('adds each library’s fonts to the page’s head once, however many of its widgets are drawn', async () => {
    const fontsFor = (library: string) => `data:text/css,/* ${library} */`
    defineWidgetElement({ kit, indexFor, stylesheet: STYLESHEET, fontsFor, tag: 'fonts-widget' })
    const elements = [
      inPage<WidgetElement>('<fonts-widget library="shop" widget="product-card"></fonts-widget>'),
      inPage<WidgetElement>('<fonts-widget library="shop" widget="product-card"></fonts-widget>'),
      inPage<WidgetElement>('<fonts-widget library="news" widget="product-card"></fonts-widget>'),
    ]
    for (const element of elements) element.data = kettle
    await expect.poll(() => elements.slice(0, 2).every((element) => rootOf(element))).toBe(true)
    const linked = [...document.head.querySelectorAll('link[rel="stylesheet"][href^="data:"]')].map((link) => link.getAttribute('href'))
    expect(linked).toEqual([fontsFor('shop'), fontsFor('news')])
  })

  it('takes data and context a page set before the element was defined', async () => {
    const element = inPage<WidgetElement>('<late-widget library="shop" widget="product-card"></late-widget>')
    const open = vi.fn()
    element.data = { ...kettle, title: 'Set early' }
    element.context = { open }
    defineWidgetElement({ kit, indexFor, stylesheet: STYLESHEET, tag: 'late-widget' })
    await expect.poll(() => element.shadowRoot?.textContent).toContain('Set early')
    expect(element.context).toEqual({ open })
  })

  it('shares one index among every element drawing from a library', async () => {
    defineWidgetElement({ kit: { ...kit }, indexFor, stylesheet: STYLESHEET, tag: 'shelf-widget' })
    const before = asked.length
    const elements = Array.from({ length: 10 }, () => inPage<WidgetElement>('<shelf-widget library="shop" widget="product-card"></shelf-widget>'))
    for (const element of elements) element.data = kettle
    await expect.poll(() => elements.every((element) => rootOf(element))).toBe(true)
    expect(asked.slice(before).filter((address) => address.endsWith('/shop/index.json'))).toHaveLength(1)
  })

  it('tells the page with a track event when its library can’t load, and draws nothing', async () => {
    const element = inPage<WidgetElement>('<curlytail-widget library="missing" widget="product-card"></curlytail-widget>')
    const tracked: TrackEvent[] = []
    element.addEventListener('curlytail-track', (event) => tracked.push((event as CustomEvent<TrackEvent>).detail))
    await expect.poll(() => tracked.map((event) => event.type)).toContain('error')
    expect(rootOf(element)).toBeNull()
  })

  it('needs a kit, indexFor and a stylesheet, in a sentence', () => {
    expect(() => defineWidgetElement({ kit, stylesheet: STYLESHEET, tag: 'no-index-widget' } as never)).toThrow('needs indexFor')
    expect(() => defineWidgetElement({ indexFor, stylesheet: STYLESHEET, tag: 'no-kit-widget' } as never)).toThrow('needs a kit')
    expect(() => defineWidgetElement({ kit, indexFor, tag: 'no-styles-widget' } as never)).toThrow('needs stylesheet')
  })
})
