// @vitest-environment node
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createHandler } from '@curlytail/server'
import ai, { AI_ROUTES } from '@curlytail/ai/server'
import { routeNames } from '@curlytail/ai/node'
import { BUILD_PATHS } from '../src/forward'
import { NOT_LISTED } from '../src/routeList'

const AI = { url: 'https://ai.example.com/', token: 't0ken' }
const storage = {
  read: async () => undefined,
  readBytes: async () => undefined,
  write: async () => {},
  writeBytes: async () => {},
  list: async () => [],
  remove: async () => {},
}

// A studio's server with the AI's server part.
function studio() {
  const handler = createHandler({ auth: () => true, modules: [ai] })
  return (path: string, body: unknown, headers: Record<string, string> = {}) =>
    handler.fetch(
      new Request(`https://studio.example.com${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...headers },
        body: JSON.stringify(body),
      }),
      { storage },
    ) as Promise<Response>
}

// How each request to the AI would follow a redirect.
const redirects: (RequestRedirect | undefined)[] = []

// What the AI was sent, it answering `answered`.
function anAi(answered = () => Response.json({ job: 'j1', status: 'running' })) {
  const sent: { url: string; headers: Record<string, string>; body: unknown }[] = []
  redirects.length = 0
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    redirects.push(init.redirect)
    sent.push({ url, headers: init.headers as Record<string, string>, body: JSON.parse(init.body as string) })
    return answered()
  })
  return sent
}

afterEach(() => vi.unstubAllGlobals())

describe('a build asked of a studio that can’t run a model', () => {
  it('is handed to the AI named, as from the studio, with its token and the caller’s login, and answers its job', async () => {
    const sent = anAi()
    const answered = await studio()('/api/ai/build', { ai: AI, prompt: 'A score card', library: 'sport' }, { authorization: 'Basic abc' })
    expect(await answered.json()).toEqual({ job: 'j1', status: 'running' })
    expect(sent[0]).toMatchObject({
      url: 'https://ai.example.com/api/build',
      headers: { authorization: 'Bearer t0ken', origin: 'https://studio.example.com' },
      body: { prompt: 'A score card', library: 'sport', login: 'Basic abc' },
    })
  })

  it('asks how a build is going without the login: there’s nothing to save', async () => {
    const sent = anAi()
    await studio()('/api/ai/build/status', { ai: AI, job: 'j1' }, { authorization: 'Basic abc' })
    expect(sent[0]!.body).toEqual({ job: 'j1' })
  })

  it('says which AI to name when it names none, and when the AI named can’t be reached', async () => {
    const unnamed = await studio()('/api/ai/build', { prompt: 'A score card' })
    expect([unnamed.status, ((await unnamed.json()) as { error: string }).error]).toEqual([400, expect.stringContaining('"ai"')])
    vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('fetch failed')))
    const unreached = await studio()('/api/ai/build', { ai: AI, prompt: 'A score card' })
    expect([unreached.status, ((await unreached.json()) as { error: string }).error]).toEqual([502, expect.stringContaining("isn't reachable")])
  })

  it('hands nothing to an AI on this machine or its network, nor follows a redirect, as the caller’s login goes with it', async () => {
    const sent = anAi()
    for (const url of ['http://localhost:5199/', 'http://169.254.169.254/', 'file:///etc/passwd']) {
      const refused = await studio()('/api/ai/build', { ai: { ...AI, url }, prompt: 'A score card' }, { authorization: 'Basic abc' })
      expect([refused.status, ((await refused.json()) as { error: string }).error]).toEqual([
        400,
        `${url} isn't a public address: name the AI's tunnel, as it printed it.`,
      ])
    }
    expect(sent).toEqual([])
    await studio()('/api/ai/build', { ai: AI, prompt: 'A score card' })
    expect(redirects).toEqual(['error'])
  })
})

describe('the AI’s server part', () => {
  const SOURCE = resolve(dirname(fileURLToPath(import.meta.url)), '../src')

  // Every file `file` imports, with what it imports, from the source.
  function importedBy(file: string, seen = new Set<string>()): Set<string> {
    if (seen.has(file)) return seen
    seen.add(file)
    for (const [, from] of readFileSync(file, 'utf8').matchAll(/from '([^']+)'/g))
      if (from!.startsWith('.')) importedBy(`${join(dirname(file), from!)}.ts`.replace(/\/index\.ts\.ts$/, '/index.ts'), seen)
      else seen.add(from!)
    return seen
  }

  it('imports nothing of Node, so a Worker runs it', () => {
    const outside = [...importedBy(join(SOURCE, 'server.ts'))].filter((each) => !each.startsWith(SOURCE))
    expect(outside.filter((each) => each.startsWith('node:') || !each.startsWith('@curlytail/'))).toEqual([])
  })

  it('lists every route the AI answers for the API page, but its own it says it leaves out', () => {
    const listed = [...AI_ROUTES.flatMap((group) => group.routes.map((route) => route.path)), ...NOT_LISTED]
    const answered = ['/api/ping', ...routeNames(), ...BUILD_PATHS]
    expect(new Set(listed)).toEqual(new Set(answered))
    expect(listed).toHaveLength(answered.length)
  })

  it('lists its routes on the studio’s server with the least role the server holds each to', () => {
    const own = createHandler({ auth: () => ({}) }).routes()
    const added = createHandler({ auth: () => ({}), modules: [ai] })
      .routes()
      .filter((route) => !own.some((each) => each.method === route.method && each.path === route.path))
    expect(AI_ROUTES.flatMap((group) => group.routes).map(({ method, path, role }) => ({ method, path, role }))).toEqual(added)
  })
})
