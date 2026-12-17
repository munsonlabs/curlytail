// @vitest-environment node
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, sep } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { checkInstall, isLocalStudio, nameStudio } from '@curlytail/builds/deploy'

afterEach(() => vi.unstubAllGlobals())

const KIT = { blocks: { Text: {} }, sources: {} }

// An install as a build writes it: app.json, and its version's files.
function anInstall() {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-install-'))
  const files = {
    'app.json': {
      format: 1,
      id: 'news',
      name: 'News',
      version: 'abc123',
      label: '5.20.0',
      base: 'abc123/',
      files: ['studio/index.js', 'studio/kit.json'],
    },
    'abc123/studio/kit.json': KIT,
    'abc123/studio/index.js': 'export default {}',
  }
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), { recursive: true })
    writeFileSync(join(folder, path), typeof content === 'string' ? content : JSON.stringify(content))
  }
  return folder
}

const filesIn = (folder: string) =>
  Object.fromEntries(
    readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name))
      .map((file) => [relative(folder, file).split(sep).join('/'), readFileSync(file, 'utf8')]),
  )

describe('checking an install before it’s deployed', () => {
  it('sends the studio its version, label and kit, with the headers that sign in, and answers what it found', async () => {
    const found = { checked: [{ library: 'news', channel: 'live', release: 3, problem: "news's live release 3: …" }], problems: [], unread: [] }
    const asked = vi.fn(async (_url: string, _init?: RequestInit) => Response.json(found))
    vi.stubGlobal('fetch', asked)
    const headers = { authorization: 'Bearer for-the-test' }
    expect(
      await checkInstall({ studio: 'https://studio.example.com/', address: 'https://news.example.com/curlytail', folder: anInstall(), headers }),
    ).toEqual(found)
    const [url, init] = asked.mock.calls[0]!
    expect(url).toBe('https://studio.example.com/api/releases/installs/check')
    expect(init?.headers).toMatchObject(headers)
    expect(JSON.parse(init?.body as string)).toEqual({ address: 'https://news.example.com/curlytail', version: 'abc123', label: '5.20.0', kit: KIT })
  })

  it('reads one already uploaded from its address, asking about every library running its app', async () => {
    const served: Record<string, unknown> = {
      'https://cdn.example.com/v5/curlytail/app.json': { id: 'news', version: 'abc123', base: 'abc123/', files: [] },
      'https://cdn.example.com/v5/curlytail/abc123/studio/kit.json': KIT,
    }
    const asked = vi.fn(async (url: string | URL, _init?: RequestInit) =>
      String(url).startsWith('https://studio.example.com')
        ? Response.json({ checked: [], problems: [], unread: [] })
        : Response.json(served[String(url)]),
    )
    vi.stubGlobal('fetch', asked)
    await checkInstall({ studio: 'https://studio.example.com', from: 'https://cdn.example.com/v5/curlytail' })
    expect(JSON.parse(asked.mock.calls.at(-1)![1]?.body as string)).toEqual({ app: 'news', version: 'abc123', kit: KIT })
  })

  it('says why when the install or the studio can’t be read', async () => {
    vi.stubGlobal('fetch', async () => new Response('gone', { status: 404 }))
    expect(await checkInstall({ studio: 'https://studio.example.com', from: 'https://cdn.example.com/v9/curlytail' })).toEqual({
      problem: 'The install at https://cdn.example.com/v9/curlytail answered 404 for app.json',
    })
    vi.stubGlobal('fetch', async () => Response.json({ error: 'Sign in first.' }, { status: 401 }))
    expect(await checkInstall({ studio: 'https://studio.example.com', folder: anInstall() })).toEqual({
      problem: 'The studio at https://studio.example.com answered 401 to the install check: Sign in first.',
    })
    expect(await checkInstall({ studio: 'https://studio.example.com', folder: mkdtempSync(join(tmpdir(), 'curlytail-none-')) })).toMatchObject({
      problem: expect.stringMatching(/has no app\.json: build the app first$/),
    })
  })
})

describe('naming an install’s studio as it’s deployed', () => {
  it('refuses none, and a studio on this machine', async () => {
    expect((await nameStudio(anInstall(), 'http://localhost:5197')).problem).toBe(
      "An install needs its own studio, not this machine's (http://localhost:5197): readers couldn't reach it.",
    )
    expect((await nameStudio(anInstall(), ' ')).problem).toMatch(/not none/)
    expect([
      isLocalStudio('http://127.0.0.1:5197/'),
      isLocalStudio('http://studio.localhost'),
      isLocalStudio('https://localhost.example.com'),
    ]).toEqual([true, true, false])
  })

  it('makes one build for staging and production that differ only in app.json’s studio', async () => {
    const built = anInstall()
    const [staging, production] = ['staging', 'production'].map((name) => {
      const folder = join(mkdtempSync(join(tmpdir(), 'curlytail-env-')), name)
      cpSync(built, folder, { recursive: true })
      return folder
    })
    await nameStudio(staging!, 'https://staging.studio.example.com/')
    await nameStudio(production!, 'https://studio.example.com')
    const [one, other] = [filesIn(staging!), filesIn(production!)]
    expect(Object.keys(one).filter((path) => one[path] !== other[path])).toEqual(['app.json'])
    const appJson = (files: Record<string, string>) => JSON.parse(files['app.json']!)
    expect({ ...appJson(one), studio: undefined }).toEqual({ ...appJson(other), studio: undefined })
    expect([appJson(one).studio, appJson(other).studio]).toEqual(['https://staging.studio.example.com', 'https://studio.example.com'])
  })
})
