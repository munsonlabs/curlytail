import { register } from '@munsonlabs/sigil'
import { render } from 'vitest-browser-vue'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { Widget, createKit } from '@curlytail/core'
import type { KitOptions } from '@curlytail/core'
import { WIDGET_ICONS, iconBlock, iconButtonBlock, withIcons } from '@curlytail/core/icon'

afterEach(() => vi.unstubAllGlobals())

const shape = (tag: string) => `<svg viewBox="0 0 24 24"><${tag} data-shape="${tag}"></${tag}></svg>`

// A CDN that answers each address with an SVG saying where it came from, a script and a handler in it.
function serve() {
  const asked: string[] = []
  vi.stubGlobal('fetch', async (url: string) => {
    asked.push(url)
    return new Response(`<svg viewBox="0 0 24 24" data-from="${url}" onload="steal()"><script>steal()</script><rect></rect></svg>`)
  })
  return asked
}

const icon = (name: string, kit = createKit({ blocks: [iconBlock] })) =>
  render(Widget, { props: { kit, definition: { version: 2, id: 'w', root: { id: 'icon', type: 'Icon', props: { name, label: name } } } } })

const svgOf = async (screen: Awaited<ReturnType<typeof icon>>) => {
  const span = screen.container.querySelector('[data-node-id="icon"]')!
  await expect.poll(() => span.querySelector('svg')).toBeTruthy()
  return span.querySelector('svg')!
}

const kitWith = (options: KitOptions) => createKit({ blocks: [iconBlock], ...options })

describe('the Icon block, in a browser', () => {
  it('draws the base set’s icon by name, cleaned of scripts and handlers', async () => {
    const asked = serve()
    const svg = await svgOf(await icon('bookmark', kitWith({ icons: { base: 'tabler' } })))
    expect(svg.dataset.from).toBe('https://cdn.jsdelivr.net/npm/@tabler/icons@3.31.0/icons/outline/bookmark.svg')
    expect(svg.outerHTML).not.toMatch(/script|onload|steal/)
    expect(asked).toHaveLength(1)
  })

  it('draws the library’s own SVG when it has one, without its script or onload, and the mapped name for one of ours', async () => {
    const asked = serve()
    const library = {
      base: 'phosphor',
      custom: { bookmark: '<svg viewBox="0 0 24 24" onload="steal()"><script>steal()</script><circle></circle></svg>' },
      map: { heart: 'heart-straight' },
    }
    const kit = withIcons(kitWith({}), library)
    const own = await svgOf(await icon('bookmark', kit))
    expect(own.querySelector('circle')).toBeTruthy()
    expect(own.outerHTML).not.toMatch(/script|onload|steal/)
    expect((await svgOf(await icon('heart', kit))).dataset.from).toBe(
      'https://cdn.jsdelivr.net/npm/@phosphor-icons/core@2.1.1/assets/regular/heart-straight.svg',
    )
    expect(asked).toHaveLength(1)
  })

  it('draws from a kit’s own set, its map under the library’s, each SVG transformed as the kit says', async () => {
    serve()
    const kit = kitWith({
      icons: { base: 'brand', map: { play: 'go' } },
      iconSets: {
        brand: {
          url: (name) => `https://icons.example.com/${name}.svg`,
          map: { bookmark: 'save', play: 'start' },
          transform: (svg) => svg.setAttribute('stroke-width', '1.5'),
        },
      },
    })
    const bookmark = await svgOf(await icon('bookmark', kit))
    expect([bookmark.dataset.from, bookmark.getAttribute('stroke-width')]).toEqual(['https://icons.example.com/save.svg', '1.5'])
    expect((await svgOf(await icon('play', kit))).dataset.from).toBe('https://icons.example.com/go.svg')
  })

  it('draws from an address, the name in place of {name}', async () => {
    serve()
    const svg = await svgOf(await icon('map-pin', kitWith({ icons: { base: 'https://icons.example.com/v2/{name}.svg' } })))
    expect(svg.dataset.from).toBe('https://icons.example.com/v2/map-pin.svg')
  })

  it('draws a kit’s registered icons from widget-icons, never the page’s lucide, which stays the studio’s', async () => {
    await register('lucide', { icons: { star: shape('rect') } })
    await register(WIDGET_ICONS, { icons: { star: shape('circle') } })
    expect((await svgOf(await icon('star'))).querySelector('[data-shape]')!.getAttribute('data-shape')).toBe('circle')
  })

  it('keeps the node’s span, labelled, to pick before its SVG arrives', async () => {
    vi.stubGlobal('fetch', () => new Promise(() => {}))
    const screen = await icon('bookmark', kitWith({ icons: { base: 'lucide' } }))
    const span = screen.getByRole('img', { name: 'bookmark' })
    await expect.element(span).toBeVisible()
    expect(span.element().getAttribute('data-node-id')).toBe('icon')
    expect(span.element().querySelector('svg')).toBeNull()
  })

  it('draws an icon button from the same set, a tap target of its own token’s size', async () => {
    const kit = createKit({ blocks: [iconButtonBlock], icons: { custom: { flag: shape('circle') } } })
    const screen = await render(Widget, {
      props: { kit, definition: { version: 2, id: 'w', root: { id: 'b', type: 'IconButton', props: { name: 'flag', label: 'Flag' } } } },
    })
    const button = screen.getByRole('button', { name: 'Flag' })
    await expect.poll(() => button.element().querySelector('circle')).toBeTruthy()
    expect(button.element().getBoundingClientRect().width).toBe(36)
  })
})
