import { render } from 'vitest-browser-vue'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createLibraryLoader } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { defineLayoutElement, defineWidgetElement } from '@curlytail/core/element'
import { developmentBridge } from 'example-bridge'
import { editions, exampleKit, frontLayout, layouts, samples, widgets } from 'example-kit'

// The example's library as a studio publishes it, read back as a page reads it: through the loader and the elements,
// so what a made-up library can't show (a widget built on components, a bundle too big to read) shows here.
const PUBLISHED = 'https://studio.example.com/published/example/'
const INDEX = `${PUBLISHED}index.json`
// A reader with editions, so the widget showing the latest has one to show.
const bridge = developmentBridge({ editions })

let asked: string[] = []

function serve() {
  const { index, files } = createPublication(exampleKit, widgets)
  const published: Record<string, string> = {
    ...files,
    'index.json': JSON.stringify({ ...index, layouts: 'layouts.json' }),
    'layouts.json': JSON.stringify(layouts),
  }
  asked = []
  const pageFetch = globalThis.fetch
  vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) => {
    if (!String(url).startsWith(PUBLISHED)) return pageFetch(url, init)
    const path = String(url).replace(PUBLISHED, '')
    asked.push(path)
    return path in published ? new Response(published[path]) : new Response('', { status: 404 })
  })
}

const drewSomething = (root: ParentNode | null | undefined) => !!root?.querySelector('.w-root:not([data-skeleton])')?.childElementCount

beforeAll(() => {
  serve()
  defineWidgetElement({ kit: exampleKit, context: bridge, indexFor: () => INDEX, stylesheet: 'data:text/css,' })
  defineLayoutElement({ kit: exampleKit, context: bridge, indexFor: () => INDEX, stylesheet: 'data:text/css,' })
})
afterEach(() => document.body.replaceChildren())

describe('the example’s library, published and read back', () => {
  it('draws every sample story a widget takes, through the loader, with the components its widget is built from', async () => {
    const library = createLibraryLoader(exampleKit, INDEX)
    await library.ready
    for (const story of samples.filter((each) => library.pick(each))) {
      await library.loadFor(story)
      const screen = await render(Widget, { props: { kit: library.kit.value, definitions: library.definitions.value, data: story, context: bridge } })
      await expect.poll(() => drewSomething(screen.container), { message: story.id }).toBe(true)
      screen.unmount()
    }
  })

  it('asks for each file once however many stories draw from it', async () => {
    const library = createLibraryLoader(exampleKit, INDEX)
    asked = []
    await Promise.all(samples.map((story) => library.loadFor(story)))
    expect(asked.length).toBe(new Set(asked).size)
  })

  it('draws every sample story a widget takes in <curlytail-widget>', async () => {
    const library = createLibraryLoader(exampleKit, INDEX)
    await library.ready
    for (const story of samples.filter((each) => library.pick(each))) {
      const element = Object.assign(document.createElement('curlytail-widget'), { data: story })
      element.setAttribute('library', 'example')
      document.body.append(element)
      await expect.poll(() => drewSomething(element.shadowRoot), { message: story.id }).toBe(true)
      element.remove()
    }
  })

  it('lays the front page out in <curlytail-layout>, every widget in it drawn', async () => {
    const element = Object.assign(document.createElement('curlytail-layout'), { items: samples })
    element.setAttribute('library', 'example')
    element.setAttribute('layout', frontLayout.id)
    element.style.width = '1200px'
    document.body.append(element)
    const undrawn = () => [...element.shadowRoot!.querySelectorAll('.w-root')].filter((root) => !root.childElementCount)
    await expect.poll(() => element.shadowRoot?.querySelectorAll('.w-root').length).toBeGreaterThan(2)
    await expect.poll(() => undrawn().map((root) => root.getAttribute('data-widget'))).toEqual([])
  })
})
