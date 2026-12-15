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
})
