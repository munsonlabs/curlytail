import { shallowRef } from 'vue'
import { createMemoryHistory } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { createKit, createRegionBlock, type Definition } from '@curlytail/core'
import { type StudioModule, defineModule } from '@curlytail/editor/host'
import { createHandler } from '@curlytail/server'
import type { Role } from '@curlytail/sdk/api'
import { createClient } from '@curlytail/sdk/client'
import { createStudioApp } from '@curlytail/studio'
import inspector from '@curlytail/inspector/studio'
import webviews from '@curlytail/webviews/studio'

const kit = createKit({ id: 'reels', blocks: [createRegionBlock({ type: 'Spot', accepts: ['Text', 'Divider'] })] })
const card: Definition = { version: 2, id: 'card', name: 'Card', root: { id: 'body', type: 'Text', props: { text: 'Card' } } }
const overlay: Definition = { version: 2, id: 'clip-overlay', name: 'Overlay', root: { id: 'title', type: 'Text', props: { text: 'Tide turns' } } }
const reels = { id: 'reels', name: 'Reels', kit, widgets: [card, overlay], samples: [{ clip: {} }], parts: { overlay: 'clip-overlay' } }
const PAGE = new URL('/test/browser/fixtures/page.html', location.href).href
// Where the studio's server is: what it publishes that a page imports, a kept extension's copy, is served from the fixtures.
const SERVER = new URL('/test/browser/fixtures', location.href).href

// The library's extensions as the extensions module keeps them: one kept copy, which a release names.
const keptBadge = defineModule({
  name: 'extensions',
  provides: () => ({
    extensions: { keptPaths: async () => ['extensions/badge.4f2a91c0/'] },
  }),
  kitFor: (_host, _library, kit) => ({ kit: shallowRef(kit), extensionsRead: Promise.resolve() }),
})

// The device spins in as it's popped out, and fits its room again as a panel beside it opens: it's pointed at once it
// holds still, and once the page on it listens, which a loaded machine can take a while to get to.
async function settled(element: Element) {
  const listening = () => (element as HTMLIFrameElement).contentDocument?.documentElement.classList.contains('curlytail-drafting')
  await expect.poll(listening).toBe(true)
  let last = ''
  await expect
    .poll(() => {
      const now = JSON.stringify(element.getBoundingClientRect())
      const still = now === last
      last = now
      return still
    })
    .toBe(true)
}

function memoryStorage() {
  const files = new Map<string, string>()
  return {
    read: async (key: string) => files.get(key),
    readBytes: async (key: string) => (files.has(key) ? new TextEncoder().encode(files.get(key)) : undefined),
    write: async (key: string, text: string) => void files.set(key, text),
    writeBytes: async (key: string, bytes: Uint8Array) => void files.set(key, new TextDecoder().decode(bytes)),
    list: async (folder: string) => [...files.keys()].filter((key) => key.startsWith(`${folder}/`)).sort(),
    remove: async (key: string) => [...files.keys()].forEach((each) => (each === key || each.startsWith(`${key}/`)) && files.delete(each)),
  }
}

// The studio's server in the page, a library on an app whose install has the reels webview's page; with a `role`, the
// library shared with everyone, and whoever the page signs in as that role across the studio. What `refused` says of a
// request is answered 500.
async function studioAt(
  at: string,
  {
    pages = { reels: PAGE } as Record<string, string>,
    modules = [] as StudioModule[],
    role = undefined as Role | undefined,
    refused = (() => false) as (asked: URL, method: string) => boolean,
  } = {},
) {
  const storage = memoryStorage()
  let signedIn: true | { person: string; role: Role } = true
  const handler = createHandler({ auth: () => signedIn })
  const real = globalThis.fetch
  vi.stubGlobal('fetch', async (url: string | URL | Request, init?: RequestInit) => {
    const asked = new URL(url instanceof Request ? url.url : url, location.href)
    if (!asked.href.startsWith(SERVER)) return real(url, init)
    asked.pathname = asked.pathname.slice(new URL(SERVER).pathname.length)
    if (refused(asked, init?.method ?? 'GET')) return Response.json({ error: 'Not now.' }, { status: 500 })
    return (await handler.fetch(new Request(asked, init), { storage })) ?? new Response('Not here', { status: 404 })
  })
  const client = createClient({ base: SERVER })
  await client.createLibrary('gazette', 'Gazette')
  if (role) {
    await client.requests.api('PUT', '/api/libraries/gazette/access', { access: { everyone: true, shares: [] } })
    signedIn = { person: 'kit@example.com', role }
  }
  const host = document.createElement('div')
  document.body.append(host)
  const history = createMemoryHistory()
  history.replace(at)
  const studio = createStudioApp({
    modules: [webviews, ...modules],
    history,
    server: SERVER,
    app: { kit: createKit(), webviews: [reels], webviewPages: pages } as never,
  })
  studio.mount(host)
  return {
    client,
    go: (to: string) => studio.config.globalProperties.$router.push(to),
    path: () => studio.config.globalProperties.$router.currentRoute.value.path,
    unmount: () => {
      studio.unmount()
      host.remove()
    },
  }
}

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  unmount = undefined
  vi.unstubAllGlobals()
})

describe('webviews in the studio, in a browser', () => {
  it('gives the library each webview of its own, started from the webview’s widgets the first time it’s opened', async () => {
    const studio = await studioAt('/libraries/gazette/webviews')
    unmount = studio.unmount
    await expect.element(page.getByText('Not started')).toBeVisible()
    await page.getByRole('button', { name: 'Start Reels' }).click()
    await expect.element(page.getByText('Gazette’s, released with it')).toBeVisible()
    const started = (await studio.client.drafts('gazette.reels')) as Definition[]
    expect(started.map((widget) => [widget.id, widget.template?.id])).toEqual([
      ['card', 'card'],
      ['clip-overlay', 'clip-overlay'],
    ])
  })

  it('says a webview’s drafts couldn’t be read, offering to try again and never to start it over them', async () => {
    let down = true
    const studio = await studioAt('/libraries/gazette/webviews', {
      refused: (asked, method) => down && method === 'GET' && asked.pathname === '/api/libraries/gazette.reels/drafts',
    })
    unmount = studio.unmount
    await expect.element(page.getByText('Couldn’t read its drafts')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Start Reels' })).not.toBeInTheDocument()
    await studio.client.saveDrafts('gazette.reels', [overlay])
    down = false
    await page.getByRole('button', { name: 'Read Reels again' }).click()
    await expect.element(page.getByText('Not live')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Open Reels' })).toBeVisible()
    expect((await studio.client.drafts('gazette.reels')).map((widget) => (widget as Definition).id)).toEqual(['clip-overlay'])
  })

  it('previews the page popped out of the editor from the install, tried on the drafts, and a widget picked there opens', async () => {
    const studio = await studioAt('/edit/gazette.reels/card')
    unmount = studio.unmount
    await studio.client.saveDrafts('gazette.reels', [card, overlay])
    await page.getByRole('button', { name: 'Page', exact: true }).click()
    const frame = page.getByTitle('The page')
    await expect.element(frame).toBeVisible()
    expect(frame.element().getAttribute('src')).toBe(`${PAGE}?preview=&library=gazette&channel=drafts`)
    // Picking is on once the page has asked and been told, a round trip a test, unlike a person, can click before.
    const picking = () => (frame.element() as HTMLIFrameElement).contentDocument?.documentElement.classList.contains('curlytail-picking')
    await expect.poll(picking).toBe(true)
    await settled(frame.element())
    await page.frameLocator(frame).getByText('Tide turns').click()
    await expect.element(page.getByRole('button', { name: 'Widgets' })).toHaveTextContent('Overlay')
  })

  it('draws a page drawn edge to edge behind the status bar and island, telling it the device’s safe area', async () => {
    const studio = await studioAt('/edit/gazette.reels/card')
    unmount = studio.unmount
    await page.getByRole('button', { name: 'Page', exact: true }).click()
    const frame = page.getByTitle('The page')
    await expect.poll(() => document.querySelector('.device-frame')?.hasAttribute('data-cover')).toBe(true)
    const inset = () => (frame.element() as HTMLIFrameElement).contentDocument?.documentElement.style.getPropertyValue('--curlytail-safe-area-top')
    await expect.poll(inset).toBe('54px')
  })

  it('drops a block dragged from Insert onto the page into the part under the pointer, opening it with the block picked', async () => {
    const stacked: Definition = { ...overlay, root: { id: 'clip', type: 'Stack', children: [overlay.root] } }
    const studio = await studioAt('/edit/gazette.reels/card', { modules: [inspector] })
    unmount = studio.unmount
    await studio.client.saveDrafts('gazette.reels', [card, stacked])
    await page.getByRole('button', { name: 'Page', exact: true }).click()
    const frame = page.getByTitle('The page')
    const title = page.frameLocator(frame).getByText('Tide turns')
    await expect.element(title).toBeVisible()
    await page.elementLocator(document.querySelector('[data-panel-button="insert"]')!).click()
    await settled(frame.element())
    // Low on the title, in the page's scaled pixels: the divider goes after it.
    const shown = frame.element().getBoundingClientRect()
    const scale = shown.width / (frame.element() as HTMLElement).offsetWidth
    const box = title.element().getBoundingClientRect()
    const targetPosition = { x: (box.left + box.width / 2) * scale, y: (box.top + box.height * 0.8) * scale }
    await userEvent.dragAndDrop(page.getByRole('button', { name: 'Divider' }), frame, { targetPosition, steps: 10 })
    await expect.element(page.getByRole('button', { name: 'Widgets' })).toHaveTextContent('Overlay')
    await expect
      .poll(async () =>
        ((await studio.client.drafts('gazette.reels')) as Definition[])
          .find((each) => each.id === 'clip-overlay')
          ?.root.children?.map((node) => node.type),
      )
      .toEqual(['Text', 'Divider'])
  })

  it('outlines each part on the page’s drafts, shows a spot nobody filled, and drops a block dragged onto it inside', async () => {
    const spot: Definition = { ...overlay, root: { id: 'spot', type: 'Spot', children: [] } }
    const studio = await studioAt('/edit/gazette.reels/card', { modules: [inspector] })
    unmount = studio.unmount
    await studio.client.saveDrafts('gazette.reels', [card, spot])
    await page.getByRole('button', { name: 'Page', exact: true }).click()
    const frame = page.getByTitle('The page')
    const drawn = () => (frame.element() as HTMLIFrameElement).contentDocument?.querySelector<HTMLElement>('[data-node-id="spot"]')
    await expect.poll(() => drawn()?.getBoundingClientRect().height ?? 0).toBeGreaterThan(0)
    const part = drawn()!.closest<HTMLElement>('[data-part]')!
    expect([part.dataset.part, part.ownerDocument.defaultView!.getComputedStyle(part).outlineStyle]).toEqual(['overlay', 'dashed'])
    await page.elementLocator(document.querySelector('[data-panel-button="insert"]')!).click()
    await settled(frame.element())
    const scale = frame.element().getBoundingClientRect().width / (frame.element() as HTMLElement).offsetWidth
    const box = drawn()!.getBoundingClientRect()
    const targetPosition = { x: (box.left + box.width / 2) * scale, y: (box.top + box.height / 2) * scale }
    await userEvent.dragAndDrop(page.getByRole('button', { name: 'Divider' }), frame, { targetPosition, steps: 10 })
    await expect
      .poll(async () =>
        ((await studio.client.drafts('gazette.reels')) as Definition[])
          .find((each) => each.id === 'clip-overlay')
          ?.root.children?.map((node) => node.type),
      )
      .toEqual(['Divider'])
  })

  it('moves a block dragged on the page’s drafts from one part into another, one undo putting it back in both', async () => {
    const spot: Definition = { ...overlay, root: { id: 'spot', type: 'Spot', children: [] } }
    const extra: Definition = {
      version: 2,
      id: 'clip-extra',
      root: { id: 'extra', type: 'Spot', children: [{ id: 'note', type: 'Text', props: { text: 'New this week' } }] },
    }
    const studio = await studioAt('/edit/gazette.reels/card', { modules: [inspector] })
    unmount = studio.unmount
    await studio.client.saveDrafts('gazette.reels', [card, spot, extra])
    await page.getByRole('button', { name: 'Page', exact: true }).click()
    const shown = () => (page.getByTitle('The page').element() as HTMLIFrameElement).contentDocument
    const node = (id: string) => shown()?.querySelector<HTMLElement>(`[data-node-id="${id}"]`)
    await expect.poll(() => (node('note') && node('spot')?.getBoundingClientRect().height) || 0).toBeGreaterThan(0)
    await expect.poll(() => shown()?.documentElement.classList.contains('curlytail-picking')).toBe(true)
    const middle = (element: HTMLElement) => {
      const box = element.getBoundingClientRect()
      return { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 }
    }
    const pointer = (type: string, target: HTMLElement, at: { clientX: number; clientY: number }) =>
      target.dispatchEvent(
        new (shown()!.defaultView!.PointerEvent)(type, { bubbles: true, cancelable: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, ...at }),
      )
    const from = middle(node('note')!)
    const to = middle(node('spot')!)
    pointer('pointerdown', node('note')!, from)
    pointer('pointermove', node('note')!, { clientX: from.clientX + 10, clientY: from.clientY })
    pointer('pointermove', node('note')!, to)
    pointer('pointerup', node('note')!, to)
    const childrenOf = async (id: string) =>
      ((await studio.client.drafts('gazette.reels')) as Definition[]).find((each) => each.id === id)?.root.children?.map((child) => child.id)
    await expect.poll(() => childrenOf('clip-overlay')).toEqual(['note'])
    expect(await childrenOf('clip-extra')).toEqual([])
    // Popped out, the page sits over the editor's toolbar: it's closed to undo there.
    await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click()
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    await expect.poll(() => childrenOf('clip-extra')).toEqual(['note'])
    expect(await childrenOf('clip-overlay')).toEqual([])
  })

  it('pops the page out at the address Settings keeps for it, for an app that installs none', async () => {
    const studio = await studioAt('/settings', { pages: {} })
    unmount = studio.unmount
    const reelsAddress = page.getByRole('textbox', { name: 'Reels' })
    await reelsAddress.fill(PAGE)
    await page.elementLocator(reelsAddress.element().closest('form')!).getByRole('button', { name: 'Save', exact: true }).click()
    await expect.element(page.getByText('Addresses saved')).toBeVisible()
    await studio.client.saveDrafts('gazette.reels', [card, overlay])
    await studio.go('/edit/gazette.reels/card')
    await page.getByRole('button', { name: 'Page', exact: true }).click()
    const frame = page.getByTitle('The page')
    await expect.element(frame).toBeVisible()
    expect(frame.element().getAttribute('src')).toBe(`${PAGE}?preview=&library=gazette&channel=drafts`)
  })

  it('redraws the popped-out page as a part of it is edited, before anything is published', async () => {
    const studio = await studioAt('/edit/gazette.reels/clip-overlay')
    unmount = studio.unmount
    await studio.client.saveDrafts('gazette.reels', [card, overlay])
    await page.getByRole('button', { name: 'Page', exact: true }).click()
    const drawn = page.frameLocator(page.getByTitle('The page'))
    await expect.element(drawn.getByText('Tide turns')).toBeVisible()
    await userEvent.fill(
      page.getByRole('textbox', { name: 'The widget as JSON' }),
      JSON.stringify({ ...overlay, root: { ...overlay.root, props: { text: 'The tide turned' } } }),
    )
    await expect.element(drawn.getByText('The tide turned')).toBeVisible()
  })

  it('offers the canvas the width the popped-out page draws the open part at, on the device it’s on', async () => {
    const studio = await studioAt('/edit/gazette.reels/clip-overlay')
    unmount = studio.unmount
    await studio.client.saveDrafts('gazette.reels', [card, overlay])
    await page.getByRole('button', { name: 'Page', exact: true }).click()
    await expect.element(page.frameLocator(page.getByTitle('The page')).getByText('Tide turns')).toBeVisible()
    const onAPhone = page.getByRole('button', { name: /^Width: On a phone/ })
    await expect.element(onAPhone).toBeInTheDocument()
    await onAPhone.click()
    await expect.poll(() => document.querySelector('[data-frame-focused]')?.getBoundingClientRect().width ?? 0).toBeGreaterThan(0)
  })

  it('draws a widget using a block of the library’s extensions on the drafts, as it will once published', async () => {
    const studio = await studioAt('/edit/gazette.reels/clip-overlay', { modules: [keptBadge] })
    unmount = studio.unmount
    const badged: Definition = { ...overlay, root: { id: 'badge', type: 'TestBadge', props: { text: 'Breaking' } } }
    await studio.client.saveDrafts('gazette.reels', [card, badged])
    await page.getByRole('button', { name: 'Page', exact: true }).click()
    await expect.element(page.frameLocator(page.getByTitle('The page')).getByText('Breaking')).toBeVisible()
  })

  it('sends a webview’s library from the Samples page’s address to its overview, as it keeps no samples of its own', async () => {
    const studio = await studioAt('/libraries/gazette.reels/samples')
    unmount = studio.unmount
    await expect.poll(studio.path).toBe('/libraries/gazette.reels')
  })

  it('won’t delete a widget its page draws', async () => {
    const studio = await studioAt('/edit/gazette.reels/clip-overlay')
    unmount = studio.unmount
    await studio.client.saveDrafts('gazette.reels', [card, overlay])
    await expect.element(page.getByRole('button', { name: 'Widgets' })).toHaveTextContent('Overlay')
    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('button', { name: /^More for / }).click()
    await expect.element(page.getByRole('menuitem', { name: 'The page draws it as its overlay' })).toBeVisible()
  })
})

describe('webviews in the studio, for each role', () => {
  it('shows a viewer a webview not started with Start off, saying who can', async () => {
    const studio = await studioAt('/libraries/gazette/webviews', { role: 'viewer' })
    unmount = studio.unmount
    const start = page.getByRole('button', { name: 'Start Reels' })
    await expect.element(start).toBeDisabled()
    ;(start.element().closest('.disabled-reason') as HTMLElement).focus()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Only an editor or a publisher can do this: you’re a viewer of Gazette.')
  })

  it('lets an editor start one', async () => {
    const studio = await studioAt('/libraries/gazette/webviews', { role: 'editor' })
    unmount = studio.unmount
    await page.getByRole('button', { name: 'Start Reels' }).click()
    await expect.element(page.getByText('Gazette’s, released with it')).toBeVisible()
  })
})
