// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createKit, createLibraryLoader } from '@curlytail/core'
import { createPublication, FORMATS } from '@curlytail/core/editing'
import { bearerToken, createHandler } from '@curlytail/server'
import releases from '@curlytail/releases/server'

const STUDIO = 'https://studio.example.com'
const TOKEN = 'made-up-token-for-the-tests'
const signedIn = { authorization: `Bearer ${TOKEN}` }

const story = { id: 'story', setup: ({ data }) => data.value }
const kit = createKit({ sources: [story] })

function memoryStorage() {
  const files = new Map()
  const under = (folder) => (folder === '' ? '' : `${folder}/`)
  return {
    files,
    read: async (key) => files.get(key),
    readBytes: async (key) => files.get(key),
    write: async (key, text) => void files.set(key, text),
    writeBytes: async (key, bytes) => void files.set(key, bytes),
    list: async (folder) => [...files.keys()].filter((key) => key.startsWith(under(folder))).sort(),
    async remove(key) {
      for (const each of files.keys()) if (each === key || each.startsWith(`${key}/`)) files.delete(each)
    },
  }
}

const card = (kicker) => ({
  id: 'card',
  version: FORMATS.definition.write,
  root: { id: 'card', type: 'Stack', children: [{ id: 'kicker', type: 'Text', props: { text: kicker } }] },
})
const quote = { id: 'quote', version: FORMATS.definition.write, root: { id: 'quote', type: 'Text', props: { text: 'Said and done.' } } }
const publicationOf = (...widgets) => createPublication(kit, widgets)

/** A studio's server with the releases module and a library, `news`: `ask(path, { method, body, headers })`, signed in unless `headers` says otherwise. */
async function aStudio() {
  const storage = memoryStorage()
  const handler = createHandler({ auth: bearerToken(TOKEN), modules: [releases] })
  const ask = (path, { headers = signedIn, body, ...init } = {}) =>
    handler.fetch(
      new Request(`${STUDIO}${path}`, { ...init, headers: { 'content-type': 'application/json', ...headers }, ...(body !== undefined && { body: JSON.stringify(body) }) }),
      { storage },
    )
  await ask('/api/libraries', { method: 'POST', body: { id: 'news', name: 'News' } })
  const publish = (publication, note) => ask('/api/releases/news', { method: 'POST', body: { publication, ...(note && { note }) } })
  const point = (channel, release) => ask(`/api/releases/news/channels/${channel}`, { method: 'POST', body: { release } })
  const published = async (path) => {
    const answer = await ask(`/published/news/${path}`, { headers: {} })
    return answer.ok ? answer.json() : answer.status
  }
  const fetchFile = (url) => handler.fetch(new Request(url), { storage })
  return { storage, ask, publish, point, published, fetchFile }
}

const releasedFiles = (storage, number) =>
  new Map([...storage.files].filter(([key]) => key.startsWith(`published/news/versions/${number}/`)))

describe('milestone 19: publishing a release', () => {
  it('writes each publish as the next release, under published/<library>/versions/<n>/, its index naming its widgets', async () => {
    const { publish, published } = await aStudio()
    const answer = await publish(publicationOf(card('News')), 'The first one')
    expect(answer.status).toBe(201)
    expect((await answer.json()).release).toEqual(expect.objectContaining({ number: 1, note: 'The first one', widgets: [expect.objectContaining({ id: 'card' })] }))
    expect((await (await publish(publicationOf(card('Sport')))).json()).release.number).toBe(2)
    const index = await published('versions/1/index.json')
    expect(index.widgets.map((entry) => entry.id)).toEqual(['card'])
    expect(await published(`versions/1/${index.widgets[0].file}`)).toEqual(expect.objectContaining({ id: 'card' }))
  })

  it('never writes a release’s files again, whatever is published or pointed at after it', async () => {
    const { storage, publish, point } = await aStudio()
    await publish(publicationOf(card('News')))
    const first = releasedFiles(storage, 1)
    await publish(publicationOf(card('Sport'), quote))
    await point('live', 2)
    await point('live', 1)
    expect(releasedFiles(storage, 1)).toEqual(first)
  })

  it('is loaded by no app until a channel points at it', async () => {
    const { publish, published } = await aStudio()
    await publish(publicationOf(card('News')))
    expect(await published('index.json')).toBe(404)
  })

  it('gives two publishes at once a number each', async () => {
    const { publish } = await aStudio()
    const answers = await Promise.all([publish(publicationOf(card('News'))), publish(publicationOf(card('Sport')))])
    const numbers = await Promise.all(answers.map(async (answer) => (await answer.json()).release.number))
    expect(numbers.sort()).toEqual([1, 2])
  })

  it('lists the releases newest first, each widget with its version and what changed since the one before', async () => {
    const { ask, publish } = await aStudio()
    await publish(publicationOf(card('News')))
    await publish(publicationOf(card('Sport'), quote))
    await publish(publicationOf(card('News')))
    const { releases: listed } = await (await ask('/api/releases/news')).json()
    expect(listed.map((release) => release.number)).toEqual([3, 2, 1])
    expect(listed[2].changes).toBeUndefined()
    expect(listed[1].changes).toEqual(
      expect.objectContaining({ added: [{ id: 'quote', version: 1 }], changed: [{ id: 'card', version: 2 }], removed: [] }),
    )
    expect(listed[0].changes).toEqual(expect.objectContaining({ added: [], changed: [{ id: 'card', version: 1 }], removed: [{ id: 'quote' }] }))
  })

  it('refuses what isn’t a publication, a file outside its folder, and a library it hasn’t got, each in a sentence', async () => {
    const { ask, publish } = await aStudio()
    const refused = async (answer, status) => {
      expect(answer.status).toBe(status)
      expect((await answer.json()).error).toMatch(/\w+ \w+/)
    }
    await refused(await ask('/api/releases/news', { method: 'POST', body: { note: 'Nothing' } }), 400)
    const sneaky = publicationOf(card('News'))
    await refused(await publish({ ...sneaky, files: { ...sneaky.files, '../../libraries/news/drafts.json': '[]' } }), 400)
    await refused(await ask('/api/releases/sport', { method: 'POST', body: { publication: sneaky } }), 404)
  })
})

describe('milestone 19: channels', () => {
  it('points Live at a release: index.json is its index, its files’ paths from the library’s folder, and saying which', async () => {
    const { publish, point, published } = await aStudio()
    await publish(publicationOf(card('News')))
    const answer = await point('live', 1)
    expect(answer.status).toBe(200)
    expect((await answer.json()).channels.live).toEqual(expect.objectContaining({ release: 1, deployedAt: expect.any(String) }))
    const live = await published('index.json')
    expect(live.release).toBe(1)
    expect(live.widgets[0].file).toMatch(/^versions\/1\/widgets\/card\.[a-z0-9]+\.json$/)
  })

  it('points Preview apart, at index.preview.json, leaving Live as it was', async () => {
    const { publish, point, published } = await aStudio()
    await publish(publicationOf(card('News')))
    await point('live', 1)
    await publish(publicationOf(card('Sport')))
    await point('preview', 2)
    expect((await published('index.preview.json')).release).toBe(2)
    expect((await published('index.json')).release).toBe(1)
  })

  it('rolls back by pointing at an earlier release, every deploy recorded newest first', async () => {
    const { ask, publish, point, published } = await aStudio()
    await publish(publicationOf(card('News')))
    await publish(publicationOf(card('Sport')))
    await point('live', 2)
    await point('live', 1)
    expect((await published('index.json')).release).toBe(1)
    const { channels, deployments } = await (await ask('/api/releases/news')).json()
    expect(channels.live).toEqual(expect.objectContaining({ release: 1 }))
    expect(deployments.map(({ channel, release }) => ({ channel, release }))).toEqual([
      { channel: 'live', release: 1 },
      { channel: 'live', release: 2 },
    ])
  })

  it('is what a library loader reads, finding the release’s widgets from the channel’s index', async () => {
    const { publish, point, fetchFile } = await aStudio()
    await publish(publicationOf(card('News')))
    await publish(publicationOf(card('Sport')))
    await point('live', 2)
    await point('live', 1)
    const library = createLibraryLoader(kit, `${STUDIO}/published/news/index.json`, { fetch: fetchFile })
    expect((await library.load('card')).root.children[0].props.text).toBe('News')
  })

  it('refuses a channel there isn’t, a release that isn’t a number, and one there isn’t, each in a sentence', async () => {
    const { publish, point } = await aStudio()
    await publish(publicationOf(card('News')))
    const status = async (answer) => [answer.status, typeof (await answer.json()).error]
    expect(await status(await point('beta', 1))).toEqual([404, 'string'])
    expect(await status(await point('live', 'first'))).toEqual([400, 'string'])
    expect(await status(await point('live', 9))).toEqual([404, 'string'])
  })
})

describe('milestone 19: what apps load', () => {
  it('caches a release’s files for good, and asks for a channel’s index fresh, Preview’s too', async () => {
    const { ask, publish, point } = await aStudio()
    await publish(publicationOf(card('News')))
    await point('live', 1)
    await point('preview', 1)
    const cacheOf = async (path) => (await ask(`/published/news/${path}`, { headers: {} })).headers.get('Cache-Control')
    expect(await cacheOf('versions/1/index.json')).toBe('public, max-age=31536000, immutable')
    expect(await cacheOf('index.json')).toBe('no-cache')
    expect(await cacheOf('index.preview.json')).toBe('no-cache')
  })
})
