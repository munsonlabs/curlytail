import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createPublication } from '@curlytail/core/editing'
import { storiesKit } from 'stories-kit'
import { relatedLayout, storyPageWidgets, withStoryPage } from 'stories-kit/story-page'
import App from '../src/App.vue'

const STUDIO = 'https://studio.example.com'

// The install beside the page naming its studio, and the story page as it's live there for `stories`.
function serve() {
  const { index, files } = createPublication(withStoryPage(storiesKit), storyPageWidgets)
  const live: Record<string, string> = {
    ...files,
    'index.story-page.json': JSON.stringify({ ...index, layouts: 'layouts.json' }),
    'layouts.json': JSON.stringify([relatedLayout]),
  }
  vi.stubGlobal('fetch', async (url: URL | string) => {
    const address = new URL(url, location.href)
    if (address.pathname === '/install/app.json') return Response.json({ version: 'v1', studio: STUDIO })
    if (address.origin !== STUDIO) return new Response('<svg xmlns="http://www.w3.org/2000/svg"></svg>')
    const text = live[address.pathname.replace('/published/stories/', '')]
    return new Response(text ?? '{}', { status: text === undefined ? 404 : 200 })
  })
}

async function shown(search: string, app = {}) {
  history.replaceState(null, '', `/install/v1/webviews/story-page/${search}`)
  const page = mount(App, { props: { install: '/install/', app } })
  await vi.waitFor(async () => (await flushPromises(), expect(page.find('.story-page').exists()).toBe(true)))
  await flushPromises()
  return page
}

afterEach(() => vi.unstubAllGlobals())

describe('the story page', () => {
  it('draws its parts for the story its address names, from the studio its install names', async () => {
    serve()
    const page = await shown('?library=stories&story=harbour')
    expect(page.get('[data-widget="story-page-header"] [data-node-id="title"]').text()).toBe('Harbour redevelopment clears its final hurdle')
    expect(page.find('[data-widget="story-page-body"]').exists()).toBe(true)
    expect(page.findAll('[data-widget="related-card"] [data-node-id="title"]')[0]!.text()).toBe(
      'Allotment waiting list falls for the first time in a decade',
    )
  })

  it('shares the story through the app it’s in', async () => {
    serve()
    const shared: string[] = []
    const page = await shown('?library=stories&story=harbour', { share: (id: string) => shared.push(id) })
    await page.get('[data-node-id="share"]').trigger('click')
    expect(shared).toEqual(['harbour'])
  })

  it('asks which library when its address names none', async () => {
    serve()
    history.replaceState(null, '', '/install/v1/webviews/story-page/')
    const page = mount(App, { props: { install: '/install/' } })
    expect(page.text()).toBe('Which library’s story page? Open this page with ?library= and its id.')
  })
})
