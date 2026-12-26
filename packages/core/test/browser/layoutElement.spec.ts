import { page } from 'vite-plus/test/browser'
import { afterEach, beforeAll, describe, expect, it } from 'vite-plus/test'
import type { LayoutDefinition, TrackEvent } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { defineLayoutElement } from '@curlytail/core/element'
import { indexFor, inPage, kit, productCard, serve, shop, STYLESHEET } from './fixtures/published/library'

type LayoutElement = HTMLElement & { items?: unknown[] }

// One product across the top, then two side by side on a desktop's width, one above the other on a phone's.
const front: LayoutDefinition = {
  version: 1,
  id: 'front',
  sections: [
    {
      slots: [
        { id: 'lead', span: { sm: 12 }, fill: { take: 1 } },
        { id: 'left', span: { sm: 12, lg: 6 }, fill: { take: 1 } },
        { id: 'right', span: { sm: 12, lg: 6 }, fill: { take: 1 } },
      ],
    },
  ],
}
const products = ['Teapot', 'Kettle', 'Mug'].map((title, at) => ({ id: `p${at}`, kind: 'product', title }))
let asked: string[] = []

const cell = (element: Element, slot: string) => element.shadowRoot!.querySelector<HTMLElement>(`[data-slot="${slot}"]`)

beforeAll(() => {
  ;({ asked } = serve({ layouts: [front] }))
  defineLayoutElement({ kit, indexFor, stylesheet: STYLESHEET })
})
afterEach(() => {
  document.body.replaceChildren()
  shop.open.mockClear()
  localStorage.clear()
})

describe('<curlytail-layout>', () => {
  it('lays out its items by the library’s layout, each drawn by the widget its data matches, in an open shadow root', async () => {
    const element = inPage<LayoutElement>(
      `<curlytail-layout library="shop" layout="front"><script type="application/json">${JSON.stringify(products)}</script></curlytail-layout>`,
      '1200px',
    )
    await expect.poll(() => element.shadowRoot?.textContent).toContain('Mug')
    expect(element.shadowRoot!.querySelector('.w-layout')!.getAttribute('part')).toBe('layout')
    expect(['lead', 'left', 'right'].map((slot) => cell(element, slot)!.textContent)).toEqual(['Teapot', 'Kettle', 'Mug'])
  })

  it('lays out by the server’s index once it comes, though the one kept from an earlier visit had no layouts', async () => {
    const { index } = createPublication(kit, [productCard])
    localStorage.setItem(`curlytail-index:${indexFor({ library: 'shop', channel: 'live' })}`, JSON.stringify({ savedAt: Date.now(), index }))
    defineLayoutElement({ kit: { ...kit }, indexFor, stylesheet: STYLESHEET, tag: 'kept-layout' })
    const element = inPage<LayoutElement>('<kept-layout library="shop" layout="front"></kept-layout>', '1200px')
    element.items = products
    await expect.poll(() => element.shadowRoot?.textContent).toContain('Mug')
    expect(element.shadowRoot!.querySelector('[part="problem"]')).toBeNull()
  })

  it('lays out to its own width, not the window’s', async () => {
    const wide = inPage<LayoutElement>('<curlytail-layout library="shop" layout="front"></curlytail-layout>', '1200px')
    const narrow = inPage<LayoutElement>('<curlytail-layout library="shop" layout="front"></curlytail-layout>', '360px')
    wide.items = narrow.items = products
    await expect.poll(() => cell(wide, 'left')?.style.gridColumn).toBe('span 6')
    await expect.poll(() => cell(narrow, 'left')?.style.gridColumn).toBe('span 12')
  })

  it('lays out again when its items change, loading a widget only once an item needs it', async () => {
    defineLayoutElement({ kit: { ...kit }, indexFor, stylesheet: STYLESHEET, tag: 'fresh-layout' })
    const before = asked.length
    const element = inPage<LayoutElement>('<fresh-layout library="shop" layout="front"></fresh-layout>')
    element.items = []
    await expect.poll(() => element.shadowRoot?.querySelector('.w-layout')).toBeTruthy()
    const widgetsAsked = () => asked.slice(before).filter((address) => /\/(?:widgets\/|library\.)/.test(address))
    expect(widgetsAsked()).toEqual([])
    element.items = [{ id: 'p4', kind: 'product', title: 'Saucer' }]
    await expect.poll(() => element.shadowRoot?.textContent).toContain('Saucer')
    expect(widgetsAsked()).toHaveLength(1)
  })

  it('tells the page of any widget’s actions, and lets it stop them', async () => {
    const element = inPage<LayoutElement>('<curlytail-layout library="shop" layout="front"></curlytail-layout>', '1200px')
    element.items = products
    const titles: string[] = []
    element.addEventListener('curlytail-action', (event) => {
      titles.push((event as CustomEvent<{ data: { title: string } }>).detail.data.title)
      event.preventDefault()
    })
    await expect.poll(() => cell(element, 'right')?.querySelector('[data-node-id="card"]')).toBeTruthy()
    await page.elementLocator(cell(element, 'right')!.querySelector('[data-node-id="card"]')!).click()
    expect(titles).toEqual(['Mug'])
    expect(shop.open).not.toHaveBeenCalled()
  })

  it('says so in a sentence for a layout the library hasn’t got, telling the page, and lays out nothing', async () => {
    const element = inPage<LayoutElement>('<curlytail-layout library="shop" layout="window"></curlytail-layout>')
    const tracked: TrackEvent[] = []
    element.addEventListener('curlytail-track', (event) => tracked.push((event as CustomEvent<TrackEvent>).detail))
    element.items = products
    await expect.poll(() => element.shadowRoot?.textContent).toBe('The library has no layout "window".')
    expect(tracked).toEqual([expect.objectContaining({ type: 'error', drawing: true })])
    expect(element.shadowRoot!.querySelector('.w-layout')).toBeNull()
  })

  it('needs a kit, indexFor and a stylesheet, in a sentence', () => {
    expect(() => defineLayoutElement({ indexFor, stylesheet: STYLESHEET, tag: 'no-kit-layout' } as never)).toThrow('needs a kit')
  })
})
