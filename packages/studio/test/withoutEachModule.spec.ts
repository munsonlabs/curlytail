// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { type Definition, createKit } from '@curlytail/core'
import { createPublication } from '@curlytail/core/editing'
import { apiWithout, moduleNames } from './everyModuleBut'

const card: Definition = { version: 2, id: 'card', root: { id: 'words', type: 'Text', props: { text: 'Rail strike called off' } } }
const publication = createPublication(createKit({ sources: [] }), [card])

// A route's path with a value for each of its params: the library, its widget, Preview, and 1 for a release or a version.
const filled = (path: string) =>
  path.replace(':library', 'news').replace(':widget', 'card').replace(':channel', 'preview').replace(/:\w+/g, '1').replace('*', 'index.js')

// So the library's there for every other route.
const deletesLast = (a: { method: string }, b: { method: string }) => Number(a.method === 'DELETE') - Number(b.method === 'DELETE')

// Nothing leaves the machine: an address a route reads (an app's install, an AI) isn't there.
beforeEach(() => vi.stubGlobal('fetch', async () => new Response('Not here.', { status: 404 })))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe.each(moduleNames)('the API without %s', (left) => {
  it('mounts every other module, and answers nothing at its address', async () => {
    const { routes, send } = apiWithout(left)
    expect(routes.filter((route) => route.path.startsWith(`/api/${left}/`))).toEqual([])
    expect((await send('GET', `/api/${left}/news`)).status).toBe(404)
  })

  it('answers every route the rest have, a library’s day through them none with a crash', async () => {
    const { routes, send } = apiWithout(left)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const asked: [string, string, unknown?][] = [
      ['POST', '/api/libraries', { id: 'news', name: 'News' }],
      ['PUT', '/api/libraries/news/drafts', { widgets: [card] }],
      ['POST', '/api/releases/news', { publication }],
      ['POST', '/api/releases/news/channels/preview', { release: 1 }],
      ['GET', '/api/libraries/summary'],
      ...routes
        .toSorted(deletesLast)
        .map(({ method, path }): [string, string, unknown?] => [method, filled(path), method === 'GET' ? undefined : {}]),
    ]
    const crashed: string[] = []
    for (const [method, path, body] of asked) if ((await send(method, path, body)).status === 500) crashed.push(`${method} ${path}`)
    expect(crashed).toEqual([])
  })
})
