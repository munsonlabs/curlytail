import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { defineComponent, effectScope, h, nextTick } from 'vue'
import { defineSource } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { createClient } from '@curlytail/sdk/client'
import {
  DRAFTS_MESSAGE,
  DRAFTS_READY,
  MOVE_MESSAGE,
  PAGE_READY,
  PART_WIDTHS_MESSAGE,
  SAFE_AREA_MESSAGE,
  PICK_MESSAGE,
  POINTER_MESSAGE,
  POINT_ANSWER,
  POINT_MESSAGE,
  defineWebview,
} from '@curlytail/sdk/api'
import { releasesClient } from '@curlytail/releases/client'
import { WebviewPart, createChannelLoader, driftOf, listenToStudio, readInstall, useInstalledLibrary, useWebview } from '@curlytail/releases/channels'
import { ADDRESS as APP, card, front, kit, studioOverApp } from './fixtures/studio'

afterEach(() => {
  vi.unstubAllGlobals()
  delete globalThis.curlytailApp
})

// A studio with `news` published, release 1 made for build a1 (5.20.0) and live, and an install beside the page.
async function studioAndInstall(installed = { studio: 'https://studio.example.com/', version: 'a1', label: '5.20.0' }) {
  const studio = studioOverApp()
  studio.site.install('a1', { label: '5.20.0' })
  vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) =>
    url.toString() === `${APP}/app.json` ? Response.json(installed) : studio.asked(url, init),
  )
  const client = createClient({ base: 'https://studio.example.com' })
  const releases = releasesClient(client, { kit: () => kit })
  await studio.named('news')
  await releases.publish('news', { widgets: [card('Live now')] })
  await releases.deploy('news', 'live', 1)
  return { studio, releases }
}

const inScope = <T>(run: () => T) => effectScope().run(run)!

function framedBy() {
  const posted: unknown[] = []
  const parent = { postMessage: (message: unknown) => posted.push(message) }
  vi.stubGlobal('parent', parent)
  const tell = (data: unknown, source: unknown = parent) => dispatchEvent(new MessageEvent('message', { data, source: source as never }))
  return { posted, tell }
}

describe('a channel loader', () => {
  it('reads a library’s channel from the studio at its address', async () => {
    const { releases } = await studioAndInstall()
    await releases.publish('news', { widgets: [card('Tried first')] })
    await releases.deploy('news', 'preview', 2)
    const fetchFile = (address: string) => fetch(address)
    const live = createChannelLoader(kit, { library: 'news', base: 'https://studio.example.com/', fetch: fetchFile })
    const preview = createChannelLoader(kit, { library: 'news', channel: 'preview', base: 'https://studio.example.com', fetch: fetchFile })
    expect((await live.load('card'))?.root.children?.[0]?.props).toEqual({ text: 'Live now' })
    expect((await preview.load('card'))?.root.children?.[0]?.props).toEqual({ text: 'Tried first' })
  })
})

describe('the installed library', () => {
  it('loads the library from the studio the install’s app.json names', async () => {
    await studioAndInstall()
    const page = inScope(() => useInstalledLibrary(kit, { install: APP, library: () => 'news' }))
    await page.ready
    expect(globalThis.curlytailApp?.studio).toBe('https://studio.example.com/')
    expect((await page.load('card'))?.root.children?.[0]?.props).toEqual({ text: 'Live now' })
    expect(page.definitions.value.map((definition) => definition.id)).toEqual(['card'])
  })

  it('reads the install once when the page starts reading it before it knows its library', async () => {
    await studioAndInstall()
    const asked = vi.fn(globalThis.fetch)
    vi.stubGlobal('fetch', asked)
    const early = readInstall(APP)
    const page = inScope(() => useInstalledLibrary(kit, { install: APP, library: () => 'news' }))
    await page.ready
    expect((await early).studio).toBe('https://studio.example.com/')
    expect(asked.mock.calls.filter(([url]) => url.toString() === `${APP}/app.json`)).toHaveLength(1)
  })

  it('draws a release with one broken widget, every widget built on its components but that one', async () => {
    const { releases } = await studioAndInstall()
    const panel: Definition = {
      version: 2,
      kind: 'component',
      id: 'panel',
      root: { id: 'frame', type: 'Stack', children: [{ id: 'more', type: 'Slot' }] },
    }
    const paneled: Definition = { ...card('In a panel'), id: 'paneled', root: { id: 'use', type: 'panel', children: [card().root] } }
    const broken: Definition = { version: 2, id: 'broken', root: { id: 'x', type: 'Hologram' } }
    await releases.publish('news', { widgets: [paneled, broken, panel] })
    await releases.deploy('news', 'live', 2)
    localStorage.clear()
    const page = inScope(() => useInstalledLibrary(kit, { install: APP, library: () => 'news' }))
    expect((await page.ready).checked).toBeUndefined()
    await Promise.all(['paneled', 'broken', 'panel'].map((id) => page.load(id)))
    expect(page.definitions.value.map((definition) => definition.id)).toEqual(['paneled', 'panel'])
    expect(page.library.value?.skipped.value.map((widget) => widget.id)).toEqual(['broken'])
  })

  it('says so as `curlytail:drift` when what’s live was made for another version of the app than the one installed', async () => {
    await studioAndInstall({ studio: 'https://studio.example.com', version: 'b2', label: '5.21.0' })
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const heard: CustomEvent[] = []
    addEventListener('curlytail:drift', (event) => heard.push(event as CustomEvent), { once: true })
    const page = inScope(() => useInstalledLibrary(kit, { install: APP, fallback: 'news' }))
    await page.ready
    await vi.waitFor(() => expect(heard).toHaveLength(1))
    expect(heard[0]!.detail).toEqual({ made: '5.20.0', installed: '5.21.0', library: 'news' })
    expect(warned).toHaveBeenCalledWith(expect.stringContaining('made for app version 5.20.0; 5.21.0 is installed here'))
  })

  it('says nothing of drift once the page that asked has gone', async () => {
    await studioAndInstall({ studio: 'https://studio.example.com', version: 'b2', label: '5.21.0' })
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const heard: CustomEvent[] = []
    const hear = (event: Event) => heard.push(event as CustomEvent)
    addEventListener('curlytail:drift', hear)
    const scope = effectScope()
    const page = scope.run(() => useInstalledLibrary(kit, { install: APP, fallback: 'news' }))!
    scope.stop()
    await page.ready
    await nextTick()
    removeEventListener('curlytail:drift', hear)
    expect(heard).toEqual([])
  })

  it('tells two builds called the same apart by their versions, and says nothing when they’re the same one', () => {
    expect(driftOf({ version: 'a1b2c3d4e', label: 'dev' }, { build: 'f9e8d7c6b', buildLabel: 'dev' })).toEqual({
      made: 'dev (f9e8d7c)',
      installed: 'dev (a1b2c3d)',
    })
    expect(driftOf({ version: 'a1' }, { build: 'a1' })).toBeUndefined()
  })

  it('fails in a sentence when the install names no studio, or the app no library', async () => {
    await studioAndInstall({ version: 'a1' } as never)
    const page = inScope(() => useInstalledLibrary(kit, { install: APP, library: () => 'news' }))
    await expect(page.ready).rejects.toThrow('No studio to read the library from')
    globalThis.curlytailApp = { studio: 'https://studio.example.com' }
    await expect(inScope(() => useInstalledLibrary(kit)).ready).rejects.toThrow('No library to draw')
  })
})

describe('a page the studio frames', () => {
  function drawnWidget() {
    document.body.innerHTML = '<div data-widget="card"><button data-node-id="save">Save</button></div><p>Outside</p>'
    return { save: document.querySelector('button')!, outside: document.querySelector('p')! }
  }

  it('with the pointer on select, doesn’t act on a click but posts what it landed on', () => {
    const { posted, tell } = framedBy()
    const stop = listenToStudio('news.player')
    const { save, outside } = drawnWidget()
    const acted = vi.fn()
    save.addEventListener('click', acted)
    tell({ type: POINTER_MESSAGE, library: 'news.player', mode: 'select' })
    save.click()
    outside.click()
    expect(acted).not.toHaveBeenCalled()
    expect(posted).toEqual([
      { type: PAGE_READY, library: 'news.player', cover: false },
      { type: PICK_MESSAGE, library: 'news.player', widget: 'card', node: 'save' },
    ])
    tell({ type: POINTER_MESSAGE, library: 'news.player', mode: 'interact' })
    save.click()
    expect(acted).toHaveBeenCalledOnce()
    stop()
  })

  it('says what’s at a point, as a block is dragged over it, whatever its pointer: the node, its box and how far down', () => {
    const { posted, tell } = framedBy()
    const stop = listenToStudio('news.player')
    const { save, outside } = drawnWidget()
    vi.spyOn(save, 'getBoundingClientRect').mockReturnValue({ top: 100, left: 20, width: 200, height: 40 } as DOMRect)
    const at = vi.spyOn(document, 'elementFromPoint')
    at.mockReturnValueOnce(save)
    tell({ type: POINT_MESSAGE, library: 'news.player', ask: 1, x: 50, y: 130 })
    at.mockReturnValueOnce(outside)
    tell({ type: POINT_MESSAGE, library: 'news.player', ask: 2, x: 50, y: 400 })
    expect(posted.slice(1)).toEqual([
      {
        type: POINT_ANSWER,
        library: 'news.player',
        ask: 1,
        widget: 'card',
        node: 'save',
        box: { top: 100, left: 20, width: 200, height: 40 },
        at: 0.75,
      },
      { type: POINT_ANSWER, library: 'news.player', ask: 2 },
    ])
    stop()
  })

  it('on its drafts, tells the studio of a block pressed and dragged, where it’s over and dropped, and doesn’t pick it too', () => {
    const { posted, tell } = framedBy()
    const stop = listenToStudio('news.player', { drafts: true })
    const { save, outside } = drawnWidget()
    tell({ type: POINTER_MESSAGE, library: 'news.player', mode: 'select' })
    vi.spyOn(document, 'elementFromPoint').mockReturnValue(outside)
    const pointer = (type: string, x: number, target: Element = save) =>
      target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, buttons: 1, clientX: x, clientY: 10 }))
    pointer('pointerdown', 10)
    pointer('pointermove', 12)
    expect(posted).toHaveLength(1)
    pointer('pointermove', 40)
    expect(save.classList.contains('curlytail-moving')).toBe(true)
    pointer('pointerup', 40)
    save.click()
    const from = { widget: 'card', node: 'save' }
    expect(posted.slice(1)).toEqual([
      { type: MOVE_MESSAGE, library: 'news.player', phase: 'start', from },
      { type: MOVE_MESSAGE, library: 'news.player', phase: 'over', from, to: {} },
      { type: MOVE_MESSAGE, library: 'news.player', phase: 'drop', from, to: {} },
    ])
    expect(save.classList.contains('curlytail-moving')).toBe(false)
    save.click()
    expect(posted.at(-1)).toEqual({ type: PICK_MESSAGE, library: 'news.player', widget: 'card', node: 'save' })
    stop()
  })

  it('picks with the next click after a move let go off any block, and cancels a move on Escape or a release outside it', () => {
    const { posted, tell } = framedBy()
    const stop = listenToStudio('news.player', { drafts: true })
    const { save, outside } = drawnWidget()
    tell({ type: POINTER_MESSAGE, library: 'news.player', mode: 'select' })
    vi.spyOn(document, 'elementFromPoint').mockReturnValue(outside)
    const pointer = (type: string, x: number, buttons = 1) =>
      save.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, buttons, clientX: x, clientY: 10 }))
    const phases = () =>
      posted.flatMap((message) => ((message as { type: string }).type === MOVE_MESSAGE ? [(message as { phase: string }).phase] : []))
    pointer('pointerdown', 10)
    pointer('pointermove', 40)
    pointer('pointerup', 40)
    outside.click()
    save.click()
    expect(posted.at(-1)).toEqual({ type: PICK_MESSAGE, library: 'news.player', widget: 'card', node: 'save' })
    pointer('pointerdown', 10)
    pointer('pointermove', 40)
    dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    pointer('pointerdown', 10)
    pointer('pointermove', 40)
    pointer('pointermove', 50, 0)
    expect(phases()).toEqual(['start', 'over', 'drop', 'start', 'over', 'cancel', 'start', 'over', 'cancel'])
    expect(save.classList.contains('curlytail-moving')).toBe(false)
    stop()
  })

  it('on its drafts, says each widget in its parts and the widths it’s drawn at, once they change', async () => {
    const { posted } = framedBy()
    document.body.innerHTML =
      '<div data-part="rail" data-widget="clip-rail"></div><div data-part="info" data-widget="clip-info"><div data-widget="chip"></div></div>'
    const widths: Record<string, number> = { 'clip-rail': 56, 'clip-info': 318, chip: 0 }
    for (const element of document.querySelectorAll<HTMLElement>('[data-widget]'))
      vi.spyOn(element, 'getBoundingClientRect').mockImplementation(() => ({ width: widths[element.dataset.widget!] }) as DOMRect)
    const stop = listenToStudio('news.player', { drafts: true })
    await vi.waitFor(() =>
      expect(posted).toContainEqual({
        type: PART_WIDTHS_MESSAGE,
        library: 'news.player',
        widths: { 'clip-rail': [56], 'clip-info': [318], chip: [] },
      }),
    )
    stop()
  })

  it('says whether it’s drawn edge to edge, and reads the safe area it’s told while it is', () => {
    const { posted, tell } = framedBy()
    const root = document.documentElement
    const meta = Object.assign(document.createElement('meta'), { name: 'viewport', content: 'width=device-width, viewport-fit=cover' })
    document.head.append(meta)
    const stop = listenToStudio('news.player')
    expect(posted).toContainEqual({ type: PAGE_READY, library: 'news.player', cover: true })
    tell({ type: SAFE_AREA_MESSAGE, library: 'news.player', top: 54, right: 0, bottom: 34, left: 0 })
    expect([root.style.getPropertyValue('--curlytail-safe-area-top'), root.style.getPropertyValue('--curlytail-safe-area-bottom')]).toEqual([
      '54px',
      '34px',
    ])
    stop()
    expect(root.style.getPropertyValue('--curlytail-safe-area-top')).toBe('')
    meta.remove()
    const asked = framedBy()
    listenToStudio('news.player')()
    expect(asked.posted).toContainEqual({ type: PAGE_READY, library: 'news.player', cover: false })
  })

  it('outlines each part and shows its empty regions on its drafts, as places to drop, and never on a release', () => {
    framedBy()
    const root = document.documentElement
    const onDrafts = listenToStudio('news.player', { drafts: true })
    expect(root.classList.contains('curlytail-drafting')).toBe(true)
    onDrafts()
    expect(root.classList.contains('curlytail-drafting')).toBe(false)
    const onLive = listenToStudio('news.player')
    expect(root.classList.contains('curlytail-drafting')).toBe(false)
    onLive()
  })

  it('asks for its pointer once it listens, as that may be after its frame said it', () => {
    const { posted } = framedBy()
    const stop = listenToStudio('news.player')
    expect(posted).toEqual([{ type: PAGE_READY, library: 'news.player', cover: false }])
    stop()
  })

  it('hears only its own library, and nothing when it isn’t framed', () => {
    const { posted, tell } = framedBy()
    const stop = listenToStudio('news.player')
    const { save } = drawnWidget()
    tell({ type: POINTER_MESSAGE, library: 'sport.player', mode: 'select' })
    save.click()
    expect(posted).toEqual([{ type: PAGE_READY, library: 'news.player', cover: false }])
    stop()
    vi.unstubAllGlobals()
    expect(listenToStudio('news.player')).toBeTypeOf('function')
  })
})

describe('a webview', () => {
  it('reads its parts from its own index on the channel and library the address asks for', async () => {
    const asked: string[] = []
    vi.stubGlobal('fetch', async (url: string | URL) => (asked.push(String(url)), new Response('{}', { status: 404 })))
    const page = inScope(() =>
      useWebview(kit, {
        webview: { id: 'player', parts: { header: 'card' } },
        base: 'https://studio.example.com',
        search: '?library=news&channel=preview',
      }),
    )
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await vi.waitFor(() => expect(page.ready.value).toBe(true))
    expect(asked).toContain('https://studio.example.com/published/news/index.player.preview.json')
    expect(page.failed.value).toBe(true)
  })

  it('draws a part by its name with the app’s kit and what the webview adds, inside a page that called useWebview', async () => {
    const { files } = createPublication(kit, [card('The header')])
    vi.stubGlobal('fetch', async (url: string | URL) => {
      const path = new URL(String(url)).pathname.replace('/published/news/', '')
      const file = path === 'index.player.json' ? files['index.json'] : files[path]
      return file ? new Response(file) : new Response('{}', { status: 404 })
    })
    let webviewPage: ReturnType<typeof useWebview> | undefined
    const Page = defineComponent(() => {
      const player = defineWebview({
        id: 'player',
        sources: [defineSource({ id: 'player', fields: {}, setup: () => ({}) })],
        parts: { header: 'card' },
      })
      webviewPage = useWebview(kit, { webview: player, library: 'news', base: 'https://studio.example.com', search: '' })
      return () => h(WebviewPart, { name: 'header' })
    })
    const page = mount(Page)
    await vi.waitFor(() => expect(page.text()).toContain('The header'))
    expect(page.get('[data-widget="card"]').attributes('data-part')).toBe('header')
    expect(Object.keys(webviewPage!.kit.value.sources)).toEqual(expect.arrayContaining(['player', 'screen']))
    page.unmount()
  })

  it('on the drafts, draws what the studio framing it posts, and again at each edit, before anything’s published', async () => {
    const { posted, tell } = framedBy()
    const asked = vi.fn()
    vi.stubGlobal('fetch', asked)
    const Page = defineComponent(() => {
      useWebview(kit, { webview: { id: 'player', parts: { header: 'card' } }, search: '?library=news&channel=drafts' })
      return () => h(WebviewPart, { name: 'header' })
    })
    const page = mount(Page)
    await vi.waitFor(() => expect(posted).toContainEqual({ type: DRAFTS_READY, library: 'news.player' }))
    tell({ type: DRAFTS_MESSAGE, library: 'news.player', widgets: [card('As it’s edited')], vars: {} })
    await vi.waitFor(() => expect(page.text()).toContain('As it’s edited'))
    tell({ type: DRAFTS_MESSAGE, library: 'news.player', widgets: [card('Edited again')], vars: {} })
    await vi.waitFor(() => expect(page.text()).toContain('Edited again'))
    expect(asked).not.toHaveBeenCalled()
    page.unmount()
  })

  it('on the drafts, lays out a layout part from the layouts posted with them', async () => {
    const { posted, tell } = framedBy()
    const webview = inScope(() =>
      useWebview(kit, { webview: { id: 'player', parts: { front: { layout: 'front' } } }, search: '?library=news&channel=drafts' }),
    )
    await vi.waitFor(() => expect(posted).toHaveLength(1))
    tell({ type: DRAFTS_MESSAGE, library: 'news.player', widgets: [card()], layouts: [front] })
    await vi.waitFor(() => expect(webview.ready.value).toBe(true))
    expect(webview.layout('front')?.id).toBe('front')
  })

  it('on the drafts, names only the extensions the studio keeps for the library, never another site’s', async () => {
    const { posted, tell } = framedBy()
    vi.stubGlobal('fetch', async () => new Response('{}', { status: 404 }))
    const kept = 'https://studio.example.com/published/news/extensions/chart/'
    const webview = inScope(() =>
      useWebview(kit, {
        webview: { id: 'player', parts: { header: 'card' } },
        base: 'https://studio.example.com',
        search: '?library=news&channel=drafts',
      }),
    )
    await vi.waitFor(() => expect(posted).toHaveLength(1))
    const elsewhere = ['https://elsewhere.example.com/extension/', 'https://studio.example.com/published/sport/extensions/chart/']
    tell({ type: DRAFTS_MESSAGE, library: 'news.player', widgets: [card()], extensions: [...elsewhere, kept] })
    await vi.waitFor(() => expect(webview.ready.value).toBe(true))
    expect(webview.library.value?.index.value?.extensions).toEqual([kept])
  })

  it('on the drafts, hears only the studio framing it and only for its own library, and has none when nothing frames it', async () => {
    const { posted, tell } = framedBy()
    const webview = inScope(() => useWebview(kit, { webview: { id: 'player', parts: { header: 'card' } }, search: '?library=news&channel=drafts' }))
    await vi.waitFor(() => expect(posted).toHaveLength(1))
    tell({ type: DRAFTS_MESSAGE, library: 'sport.player', widgets: [card('Another library')] })
    tell({ type: DRAFTS_MESSAGE, library: 'news.player', widgets: [card('Another window')] }, window)
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect([webview.ready.value, webview.definitions.value]).toEqual([false, []])

    vi.unstubAllGlobals()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const alone = inScope(() => useWebview(kit, { webview: { id: 'player', parts: { header: 'card' } }, search: '?library=news&channel=drafts' }))
    await vi.waitFor(() => expect(alone.ready.value).toBe(true))
    expect(alone.failed.value).toBe(true)
  })

  it('says there’s no library when neither the page nor its address names one', () => {
    const page = inScope(() => useWebview(kit, { webview: { id: 'player', parts: {} }, search: '' }))
    expect([page.noLibrary, page.ready.value, page.part('header')]).toEqual([true, true, undefined])
  })
})
