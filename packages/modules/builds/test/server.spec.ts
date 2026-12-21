// @vitest-environment node
import { describe, expect, it, vi } from 'vite-plus/test'
import { type ServerModule, type SignedIn, type Storage, createHandler } from '@curlytail/server'
import { type BuildsService, buildsServer } from '@curlytail/builds/server'

const ADDRESS = 'https://feed.example.com/curlytail'

function memoryStorage() {
  const files = new Map<string, string>()
  const storage: Storage = {
    read: async (key) => files.get(key),
    readBytes: async (key) => (files.has(key) ? new TextEncoder().encode(files.get(key)) : undefined),
    write: async (key, text) => void files.set(key, text),
    writeBytes: async (key, bytes) => void files.set(key, new TextDecoder().decode(bytes)),
    list: async (folder) => [...files.keys()].filter((key) => key.startsWith(`${folder}/`)).sort(),
    remove: async (key) => [...files.keys()].forEach((each) => (each === key || each.startsWith(`${key}/`)) && files.delete(each)),
  }
  return { files, storage }
}

// A site serving one install at ADDRESS, its files from the version's folder, changed by installing another.
function appSite() {
  const files = new Map<string, string>()
  function install(version: string, { kit, files: listed }: { kit?: unknown; files?: string[] } = {}) {
    const own = listed ?? ['studio/index.js', ...(kit ? ['studio/kit.json'] : [])]
    files.set('app.json', JSON.stringify({ format: 1, id: 'stories', name: 'Stories', version, base: `${version}/`, files: own }))
    if (kit) files.set(`${version}/studio/kit.json`, JSON.stringify(kit))
  }
  const fetch = async (url: string) => {
    const file = url.startsWith(`${ADDRESS}/`) ? files.get(url.slice(ADDRESS.length + 1)) : undefined
    return file === undefined ? new Response('', { status: 404 }) : new Response(file)
  }
  return { files, install, fetch }
}

// Another module, asking builds what a library's app is, as releases will.
const checker: ServerModule = {
  name: 'checker',
  routes(router, { service }) {
    router.get('/:library', async (_request, context) => {
      const builds = service<BuildsService>('builds')!
      const app = await builds.libraryApp(context, context.params.library)
      return Response.json({ version: app?.version, kit: app && (await builds.kitAt(app)) })
    })
  },
}

// Everyone a publisher, as with no roles set, until `signIn` gives the next requests someone with a role.
function studioOver(site = appSite(), suggested?: string) {
  const { files, storage } = memoryStorage()
  let signedIn: SignedIn | undefined
  const signIn = (next?: SignedIn) => void (signedIn = next)
  const handler = createHandler({ auth: () => signedIn ?? true, modules: [checker, buildsServer({ fetch: site.fetch, suggested })] })
  async function send(method: string, path: string, body?: unknown) {
    const request = new Request(`https://studio.example.com${path}`, {
      method,
      headers: { 'content-type': 'application/json' },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    })
    const answer = (await handler.fetch(request, { storage }))!
    return { status: answer.status, body: await answer.json() }
  }
  return { files, send, site, signIn }
}

const production = (address = ADDRESS) => ({ apps: [{ name: 'Production', address }] })

describe("a library's apps, on the server", () => {
  it('names them, reads what’s installed at each, and forgets them', async () => {
    const { files, send, site } = studioOver()
    site.install('a1')
    await send('POST', '/api/libraries', { id: 'news' })
    const named = await send('PUT', '/api/builds/libraries/news', production(` ${ADDRESS}/ `))
    expect(named.body).toEqual({
      apps: [
        {
          name: 'Production',
          address: ADDRESS,
          installed: { version: 'a1', base: `${ADDRESS}/a1/`, appJson: expect.objectContaining({ id: 'stories' }) },
        },
      ],
      edit: 'Production',
    })
    expect([...files.keys()]).toContain('libraries/news/modules/builds/apps.json')
    expect((await send('GET', '/api/builds/libraries')).body).toEqual({ apps: { news: { ...production(), edit: 'Production' } } })
    expect((await send('PUT', '/api/builds/libraries/news', { apps: [] })).body).toEqual({ apps: [] })
    expect((await send('GET', '/api/builds/libraries')).body).toEqual({ apps: {} })
  })

  it('reads no app on this machine or its network with no fetch of its own, unless its server runs here', async () => {
    const { storage } = memoryStorage()
    const fetched: string[] = []
    vi.stubGlobal('fetch', async (url: string) => (fetched.push(url), new Response('', { status: 404 })))
    const appAt = async (builds: ServerModule) => {
      const handler = createHandler({ auth: () => true, modules: [checker, builds] })
      const send = async (method: string, path: string, body?: unknown) => {
        const init = { method, headers: { 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) }
        return (await (await handler.fetch(new Request(`https://studio.example.com${path}`, init), { storage }))!.json()) as { error?: string }
      }
      await send('POST', '/api/libraries', { id: 'news' })
      await send('PUT', '/api/builds/libraries/news', production('http://169.254.169.254/latest'))
      return (await send('GET', '/api/checker/news')).error
    }
    expect(await appAt(buildsServer())).toContain('http://169.254.169.254/latest/app.json is on a private network')
    expect(fetched).toEqual([])
    expect(await appAt(buildsServer({ onThisMachine: true }))).toContain('answered 404')
    expect(new Set(fetched)).toEqual(new Set(['http://169.254.169.254/latest/app.json']))
    vi.unstubAllGlobals()
  })

  it('is edited with the app it names, else its first', async () => {
    const { send } = studioOver()
    await send('POST', '/api/libraries', { id: 'news' })
    const apps = [...production().apps, { name: 'Staging', address: 'https://staging.example.com/curlytail' }]
    expect((await send('PUT', '/api/builds/libraries/news', { apps, edit: 'Staging' })).body.edit).toBe('Staging')
    expect((await send('PUT', '/api/builds/libraries/news', { apps, edit: 'Gone' })).body.edit).toBe('Production')
  })

  it('refuses what it can’t keep, in a sentence', async () => {
    const { send } = studioOver()
    await send('POST', '/api/libraries', { id: 'news' })
    const refused = async (body: unknown, library = 'news') => (await send('PUT', `/api/builds/libraries/${library}`, body)).body.error
    expect(await refused(production('ftp://example.com'))).toBe("Production's address is an http or https address.")
    expect(await refused({ apps: [...production().apps, { name: 'production', address: ADDRESS }] })).toBe('Two apps are called production.')
    expect(await refused({ apps: [{ name: ' ', address: ADDRESS }] })).toBe('Every app needs a name: Production, Staging…')
    expect(await refused(production(), 'news.player')).toBe("news.player is a webview's library: it has news's apps.")
    expect(await refused(production(), 'sport')).toBe('No library "sport" here.')
  })

  it('gives a webview’s library its library’s apps', async () => {
    const { send, site } = studioOver()
    site.install('a1')
    await send('POST', '/api/libraries', { id: 'news' })
    await send('PUT', '/api/builds/libraries/news', production())
    expect((await send('GET', '/api/builds/libraries/news.player')).body.apps[0]).toMatchObject({ name: 'Production', installed: { version: 'a1' } })
  })

  it('says why what’s at an address can’t be read', async () => {
    const { send, site } = studioOver()
    await send('POST', '/api/libraries', { id: 'news' })
    expect((await send('PUT', '/api/builds/libraries/news', production())).body.apps[0]).toMatchObject({
      installed: null,
      problem: `Production's app, at ${ADDRESS}, couldn't be read: ${ADDRESS}/app.json answered 404.`,
    })
    site.files.set('app.json', '{ "format": 9, "id": "stories", "version": "a1", "files": [] }')
    expect((await send('GET', '/api/builds/libraries/news')).body.apps[0].problem).toBe(
      `${ADDRESS}/app.json is format 9, newer than this studio reads (1): deploy the studio again.`,
    )
  })

  it('suggests where a new library’s app is, when it’s given one', async () => {
    expect((await studioOver().send('GET', '/api/builds/libraries')).body).toEqual({ apps: {} })
    const { send } = studioOver(appSite(), 'http://app.example.com/curlytail')
    expect((await send('GET', '/api/builds/libraries')).body).toEqual({ apps: {}, suggested: 'http://app.example.com/curlytail' })
  })
})

describe('every library’s apps, where libraries are shared', () => {
  async function twoLibraries() {
    const studio = studioOver()
    for (const library of ['news', 'sport']) {
      await studio.send('POST', '/api/libraries', { id: library })
      await studio.send('PUT', `/api/builds/libraries/${library}`, production())
    }
    const shares = [
      { who: 'ed@example.com', role: 'publisher' },
      { who: 'kit@example.com', role: 'viewer' },
    ]
    await studio.send('PUT', '/api/libraries/news/access', { access: { shares } })
    const named = async () => Object.keys((await studio.send('GET', '/api/builds/libraries')).body.apps)
    return { ...studio, named }
  }

  it('names only those of the libraries the person may see', async () => {
    const { signIn, named } = await twoLibraries()
    signIn({ email: 'kit@example.com', role: 'viewer' })
    expect(await named()).toEqual(['news'])
  })

  it('names every library’s for an admin, and for anyone where no role is set', async () => {
    const { signIn, named } = await twoLibraries()
    signIn({ email: 'ada@example.com', role: 'viewer', admin: true })
    expect(await named()).toEqual(['news', 'sport'])
    signIn()
    expect(await named()).toEqual(['news', 'sport'])
  })
})

describe('the builds service', () => {
  it('answers what’s installed and what its kit can draw, read each time it’s asked', async () => {
    const { send, site } = studioOver()
    site.install('a1', { kit: { blocks: { Text: {} } } })
    await send('POST', '/api/libraries', { id: 'news' })
    await send('PUT', '/api/builds/libraries/news', production())
    expect((await send('GET', '/api/checker/news')).body).toEqual({ version: 'a1', kit: { blocks: { Text: {} } } })
    site.install('b2', { kit: { blocks: { Text: {}, Image: {} } } })
    expect((await send('GET', '/api/checker/news')).body).toEqual({ version: 'b2', kit: { blocks: { Text: {}, Image: {} } } })
  })

  it('answers nothing for a library naming no app, or a build that lists no kit', async () => {
    const { send, site } = studioOver()
    await send('POST', '/api/libraries', { id: 'news' })
    expect((await send('GET', '/api/checker/news')).body).toEqual({})
    site.install('a1')
    await send('PUT', '/api/builds/libraries/news', production())
    expect((await send('GET', '/api/checker/news')).body).toEqual({ version: 'a1' })
  })

  it('refuses a kit its build lists but that can’t be read, never answering nothing', async () => {
    const { send, site } = studioOver()
    site.install('a1', { files: ['studio/index.js', 'studio/kit.json'] })
    await send('POST', '/api/libraries', { id: 'news' })
    await send('PUT', '/api/builds/libraries/news', production())
    expect(await send('GET', '/api/checker/news')).toEqual({
      status: 502,
      body: { error: `${ADDRESS}/a1/studio/kit.json couldn't be read: the app there may be only partly installed.` },
    })
    site.files.set('a1/studio/kit.json', '<!doctype html>')
    expect((await send('GET', '/api/checker/news')).body.error).toBe(
      `${ADDRESS}/a1/studio/kit.json isn't JSON: the app there may be only partly installed.`,
    )
  })
})
