import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import App from '../src/App.vue'
import { sample } from '../src/sample'

/** The server, answering `path` with `answers[path]` (a status and a body), or not at all when it has none. */
function server(answers) {
  const asked: { path: string; method: string; body?: string }[] = []
  vi.stubGlobal('fetch', async (path: string, init: RequestInit = {}) => {
    asked.push({ path, method: init.method ?? 'GET', body: init.body as string | undefined })
    if (!answers[path]) throw new TypeError('Failed to fetch')
    const [status, body] = answers[path]
    return new Response(JSON.stringify(body), { status })
  })
  return asked
}

afterEach(() => vi.unstubAllGlobals())

describe('the studio’s page', () => {
  it('says whether its server and storage answer', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await flushPromises()
    expect(page.get('.studio-status').text()).toBe('The studio’s server and its storage answer.')
  })

  it('says when its storage, or its server, doesn’t', async () => {
    server({ '/api/health': [200, { ok: true, storage: false }] })
    const withoutStorage = mount(App)
    await flushPromises()
    expect(withoutStorage.get('.studio-status').text()).toContain('its storage doesn’t')
    server({})
    const withoutServer = mount(App)
    await flushPromises()
    expect(withoutServer.get('.studio-status').text()).toContain('doesn’t answer')
  })

  it('publishes the sample as JSON, and says where it can be read', async () => {
    const asked = server({ '/api/health': [200, { ok: true, storage: true }], '/api/published/sample.json': [201, {}] })
    const page = mount(App)
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    const published = asked.find((request) => request.method === 'PUT')!
    expect(published.path).toBe('/api/published/sample.json')
    expect(JSON.parse(published.body!)).toEqual(sample)
    expect(page.get('.studio-published').text()).toContain('/published/sample.json')
  })

  it('says when publishing didn’t work', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }], '/api/published/sample.json': [503, {}] })
    const page = mount(App)
    await page.get('.studio-publish').trigger('click')
    await flushPromises()
    expect(page.get('.studio-published').text()).toBe('Not published: the server answered 503.')
  })
})

describe('the studio’s preview', () => {
  it('draws the sample widget with @curlytail/core, every node of it, its title read from the sample’s values', async () => {
    server({ '/api/health': [200, { ok: true, storage: true }] })
    const page = mount(App)
    await flushPromises()
    expect(page.find('.studio-preview [data-widget="sample"]').exists()).toBe(true)
    expect(page.findAll('.studio-preview [data-node-id]')).toHaveLength(8)
    expect(page.get('.studio-preview h3').text()).toBe('Hello from the studio')
  })
})
