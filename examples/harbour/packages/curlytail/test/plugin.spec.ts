import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { developmentBridge } from 'harbour-bridge'
import { frontLayout, harbourKit, samples, widgets } from 'harbour-kit'
import { StoryContainer, heraldCurlytail } from 'harbour-curlytail'
import { defineComponent, h, resolveComponent } from 'vue'

const STUDIO = 'https://studio.example.com'

// What's live of `library` on the studio the install beside the page names.
function serve(
  library: string,
  { definitions = widgets, layouts = [frontLayout] }: { definitions?: Definition[]; layouts?: LayoutDefinition[] } = {},
) {
  const { index, files } = createPublication(harbourKit, definitions)
  const live: Record<string, string> = {
    ...files,
    'index.json': JSON.stringify({ ...index, layouts: 'layouts.json' }),
    'layouts.json': JSON.stringify(layouts),
  }
  const asked: string[] = []
  vi.stubGlobal('IntersectionObserver', undefined)
  vi.stubGlobal('fetch', async (url: URL | string) => {
    const address = new URL(url, location.href)
    asked.push(address.pathname)
    if (address.pathname === '/front/curlytail/app.json') return Response.json({ format: 1, id: 'harbour', version: 'v1', studio: STUDIO })
    if (address.origin !== STUDIO) return new Response('<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    const text = live[address.pathname.replace(`/published/${library}/`, '')]
    return new Response(text ?? '{}', { status: text === undefined ? 404 : 200 })
  })
  return asked
}

// The front page as it was before Curlytail: its own list, in its own template.
const FrontPage = defineComponent({
  props: { stories: { type: Array, required: true } },
  setup: (props) => () => h(resolveComponent('StoryContainer'), { stories: props.stories }),
})

const mounted: ReturnType<typeof mount>[] = []

async function opened(bridge = developmentBridge({ stories: samples })) {
  history.replaceState(null, '', '/front.html')
  const page = mount(FrontPage, { props: { stories: bridge.stories }, global: { plugins: [[heraldCurlytail, { bridge }]] }, attachTo: document.body })
  mounted.push(page)
  await vi.waitFor(async () => {
    await flushPromises()
    expect(page.find('[data-widget]').exists() && !page.find('.widget-container.is-waiting').exists()).toBe(true)
  })
  return page
}

const slotOf = (page: ReturnType<typeof mount>, story: string) =>
  page.get(`[data-story="${story}"]`).element.closest('[data-slot]')?.getAttribute('data-slot')

afterEach(() => {
  while (mounted.length) mounted.pop()!.unmount()
  vi.unstubAllGlobals()
  delete globalThis.curlytailApp
  document.body.innerHTML = ''
})

describe('the Herald’s Curlytail style', () => {
  it('draws the bridge’s stories with the library its publication names, from the studio the install names', async () => {
    const asked = serve('herald-north')
    const page = await opened(developmentBridge({ publication: 'herald-north', stories: samples }))
    expect(asked[0]).toBe('/front/curlytail/app.json')
    expect(asked).toContain('/published/herald-north/index.json')
    expect(page.findAll('[data-widget]').map((widget) => widget.attributes('data-widget'))).toContain('live-card')
    expect(page.get('[data-story="night-ferry"] [data-node-id="headline"]').text()).toBe('Night ferry returns for the summer after a two-year gap')
  })

  it('lays the stories out by the library’s layout for the page, its rules reading the bridge', async () => {
    serve('herald')
    const page = await opened()
    expect([slotOf(page, 'night-ferry'), slotOf(page, 'storm-watch'), slotOf(page, 'lighthouse-view'), slotOf(page, 'tide-tables')]).toEqual([
      'lead',
      'live',
      'opinion',
      'left',
    ])
    const subscriber = await opened(developmentBridge({ subscriber: true, stories: samples }))
    expect(
      subscriber
        .findAll('[data-slot]')
        .map((slot) => slot.attributes('data-slot'))
        .slice(0, 3),
    ).toEqual(['opinion', 'lead', 'live'])
  })

  it('is a column with a library that has no layout, and taps go through the app’s bridge', async () => {
    serve('herald', { layouts: [] })
    const tapped: string[] = []
    const page = await opened(developmentBridge({ stories: samples, open: (id) => tapped.push(id) }))
    expect(page.find('[data-slot]').exists()).toBe(false)
    await page.get('[data-story="night-ferry"] [data-node-id="card"]').trigger('click')
    expect(tapped).toEqual(['night-ferry'])
  })

  it('says a container needs the plugin, drawn in an app that doesn’t use it', () => {
    expect(() => mount(StoryContainer, { props: { stories: [] } })).toThrow(/app\.use\(heraldCurlytail, \{ bridge \}\)/)
  })
})
