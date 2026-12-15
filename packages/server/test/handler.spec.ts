// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { createHandler } from '../src/index'

/** A Storage in memory, as any host could give the server. */
function memoryStorage() {
  const files = new Map()
  return { files, answers: async () => true, read: async (key) => files.get(key) ?? null, write: async (key, json) => void files.set(key, json) }
}

/** An auth that lets in requests carrying the made-up header. */
const byHeader = (request) => request.headers.get('x-editor') === 'yes'

describe('the studio’s server, on any host', () => {
  it('runs on whatever Storage and auth it’s given', async () => {
    const storage = memoryStorage()
    const handle = createHandler({ auth: byHeader })
    const ask = (path, init = {}) =>
      handle(new Request(`https://studio.example.com${path}`, init), { storage, page: () => new Response('the studio’s page') })
    const asEditor = { headers: { 'x-editor': 'yes' } }

    expect((await ask('/')).status).toBe(403)
    expect(await (await ask('/', asEditor)).text()).toBe('the studio’s page')
    expect((await ask('/api/published/sample.json', { ...asEditor, method: 'PUT', body: '{"title":"Hello"}' })).status).toBe(201)
    expect(storage.files.get('published/sample.json')).toBe('{"title":"Hello"}')
    expect(await (await ask('/published/sample.json')).json()).toEqual({ title: 'Hello' })
  })

  it('publishes a library’s files: in folders, a widget’s named by its hash, and refuses one with more after its hash', async () => {
    const storage = memoryStorage()
    const handle = createHandler({ auth: byHeader })
    const ask = (path, init = {}) => handle(new Request(`https://studio.example.com${path}`, init), { storage, page: () => new Response('') })
    const put = (path) => ask(path, { headers: { 'x-editor': 'yes' }, method: 'PUT', body: '{"id":"card"}' })

    expect((await put('/api/published/sample/widgets/card.k3x9a.json')).status).toBe(201)
    expect(await (await ask('/published/sample/widgets/card.k3x9a.json')).json()).toEqual({ id: 'card' })
    expect((await put('/api/published/card.k3.x9.json')).status).toBe(400)
  })

  it('answers the index never cached and a file named by its hash cached for good, both readable from any address', async () => {
    const storage = memoryStorage()
    const handle = createHandler({ auth: byHeader })
    const ask = (path, init = {}) => handle(new Request(`https://studio.example.com${path}`, init), { storage, page: () => new Response('') })
    const put = (path) => ask(path, { headers: { 'x-editor': 'yes' }, method: 'PUT', body: '{}' })
    await put('/api/published/stories/index.json')
    await put('/api/published/stories/widgets/card.k3x9a.json')
    await put('/api/published/stories/notes.json')
    const headers = async (path) => {
      const answer = await ask(path)
      return [answer.headers.get('Cache-Control'), answer.headers.get('Access-Control-Allow-Origin')]
    }

    expect(await headers('/published/stories/index.json')).toEqual(['no-cache', '*'])
    expect(await headers('/published/stories/widgets/card.k3x9a.json')).toEqual(['public, max-age=31536000, immutable', '*'])
    expect(await headers('/published/stories/notes.json')).toEqual(['no-cache', '*'])
  })
})
