// @vitest-environment node
import { beforeAll, describe, expect, it } from 'vite-plus/test'
import { kitManifest } from '@curlytail/core/editing'
import type { Definition } from '@curlytail/core'
import { type StandInIssuer, standInIssuer } from '@curlytail/sdk/oidc/standin'
import { createHandler, oidc } from '@curlytail/server'
import { buildsServer } from '@curlytail/builds/server'
import releases from '@curlytail/releases/server'
import ai from '@curlytail/ai/server'
import { kit, ofType, reelKit } from '../fixtures'

// The library's extensions, as the extensions module's service gives them: a Gauge block of their own.
const gauge = { type: 'Gauge', label: 'Gauge', props: {} }
const extensions = {
  name: 'extensions',
  provides: {
    extensions: { blocksOf: async () => ({ Gauge: gauge }), devLink: async () => undefined, keptPaths: async () => [], restoreList: async () => [] },
  },
}

const API = 'https://api.example.com'
const APP = 'https://app.example.com/curlytail'

const seat: Definition = {
  version: 2,
  id: 'seat',
  name: 'Seat',
  match: ofType('seat'),
  root: { id: 'card', type: 'Stack', children: [{ id: 'name', type: 'Text', bind: { text: 'seat.name' } }] },
}

// The library's app, installed at APP: its app.json, the kit its build draws, and its reels webview's own.
async function appSite(url: string) {
  const files: Record<string, unknown> = {
    'app.json': {
      format: 1,
      id: 'votes',
      name: 'Votes',
      version: 'a1',
      base: 'a1/',
      files: ['studio/index.js', 'studio/kit.json', 'webviews/reels/kit.json'],
    },
    'a1/studio/kit.json': kitManifest(kit),
    'a1/webviews/reels/kit.json': kitManifest(reelKit),
  }
  const file = url.startsWith(`${APP}/`) ? files[url.slice(APP.length + 1)] : undefined
  return file === undefined ? new Response('', { status: 404 }) : Response.json(file)
}

let issuer: StandInIssuer
beforeAll(async () => {
  issuer = await standInIssuer()
})

// A studio's API with the AI, builds and releases modules, letting in the stand-in provider's tokens, roles in `role`.
// `onRead` hears each file read, once it's read and before it's given back.
function studio(onRead?: (key: string) => Promise<void>) {
  const files = new Map<string, string>()
  const storage = {
    read: async (key: string) => {
      const kept = files.get(key)
      await onRead?.(key)
      return kept
    },
    readBytes: async () => undefined,
    write: async (key: string, text: string) => void files.set(key, text),
    writeBytes: async () => {},
    list: async (folder: string) => [...files.keys()].filter((key) => key.startsWith(`${folder}/`)).sort(),
    remove: async (key: string) => [...files.keys()].forEach((each) => (each === key || each.startsWith(`${key}/`)) && files.delete(each)),
  }
  const handler = createHandler({
    auth: oidc({ issuer: issuer.issuer, audience: API, roles: { claim: 'role' }, fetch: issuer.fetch }),
    modules: [ai, buildsServer({ fetch: appSite }), releases, extensions],
  })
  const send = async (token: string, method: string, path: string, body?: unknown) =>
    (await handler.fetch(
      new Request(`${API}${path}`, {
        method,
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
        ...(body !== undefined && { body: JSON.stringify(body) }),
      }),
      { storage },
    ))!
  let id = 0
  // An agent's call of a tool, over MCP, its answer's text and whether it's an error.
  const call = async (token: string, path: string, name: string, args: Record<string, unknown> = {}) => {
    const answer = (await (
      await send(token, 'POST', path, { jsonrpc: '2.0', id: ++id, method: 'tools/call', params: { name, arguments: args } })
    ).json()) as {
      result: { content: { text: string }[]; isError?: boolean }
    }
    return { text: answer.result.content[0]!.text, isError: Boolean(answer.result.isError) }
  }
  const tools = async (token: string, path: string) =>
    (
      (await (await send(token, 'POST', path, { jsonrpc: '2.0', id: ++id, method: 'tools/list' })).json()) as {
        result: { tools: { name: string }[] }
      }
    ).result.tools.map((tool) => tool.name)
  return { send, call, tools }
}

const tokenFor = (email: string, role: string) => issuer.sign({ aud: API, email, email_verified: true, role })

// A PNG of one pixel, as base64.
const PIXEL = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
const front = { version: 1, id: 'front', kind: 'layout', name: 'Front', columns: 12, sections: [{ slots: [{ id: 'lead' }] }] }

// News, its app installed at APP, shared with a publisher, an editor and a viewer: each one's token.
async function sharedNews(api: ReturnType<typeof studio>) {
  const [publisher, editor, viewer] = await Promise.all([
    tokenFor('pat@example.com', 'publisher'),
    tokenFor('ed@example.com', 'editor'),
    tokenFor('vi@example.com', 'viewer'),
  ])
  await api.send(publisher, 'POST', '/api/libraries', { id: 'news', name: 'News' })
  const shares = [
    { who: 'pat@example.com', role: 'publisher' },
    { who: 'ed@example.com', role: 'editor' },
    { who: 'vi@example.com', role: 'viewer' },
  ]
  await api.send(publisher, 'PUT', '/api/libraries/news/access', { access: { shares } })
  await api.send(publisher, 'PUT', '/api/builds/libraries/news', { apps: [{ name: 'Production', address: APP }] })
  return { publisher, editor, viewer }
}

describe('an agent on the API’s /mcp, signed in with the provider', () => {
  it('edits a widget, saves it to a library’s drafts and publishes it, as the person its token names', async () => {
    const api = studio()
    const publisher = await tokenFor('pat@example.com', 'publisher')
    await api.send(publisher, 'POST', '/api/libraries', { id: 'news', name: 'News' })
    await api.send(publisher, 'PUT', '/api/builds/libraries/news', { apps: [{ name: 'Production', address: APP }] })
    expect(await api.tools(publisher, '/mcp')).toEqual(['list_libraries'])
    expect(await api.tools(publisher, '/mcp/news')).toEqual([
      'describe_kit',
      'list_samples',
      'validate_widget',
      'edit_widget',
      'list_libraries',
      'list_drafts',
      'read_theme',
      'list_layouts',
      'add_image',
      'save_draft',
      'save_theme',
      'save_layout',
      'publish',
      'make_live',
    ])
    expect(JSON.parse((await api.call(publisher, '/mcp/news', 'describe_kit')).text)).toMatchObject({ id: 'votes' })
    const gauged = { ...seat, id: 'gauge', root: { id: 'gauge', type: 'Gauge' } }
    expect((await api.call(publisher, '/mcp/news', 'validate_widget', { widget: gauged })).isError).toBe(false)
    const edited = await api.call(publisher, '/mcp/news', 'edit_widget', {
      widget: seat,
      edits: [{ op: 'set', node: 'name', path: 'props.lines', value: 2 }],
    })
    expect(edited.isError).toBe(false)
    const widget = JSON.parse(edited.text) as Definition
    expect(await api.call(publisher, '/mcp/news', 'save_draft', { library: 'news', widget })).toEqual({
      text: "Saved seat to news's drafts.",
      isError: false,
    })
    expect(JSON.parse((await api.call(publisher, '/mcp/news', 'list_drafts', { library: 'news' })).text)).toEqual([widget])
    expect(await api.call(publisher, '/mcp/news', 'publish', { library: 'news', note: 'A seat' })).toEqual({
      text: 'Published release 1 of news, on Preview.',
      isError: false,
    })
    expect(await api.call(publisher, '/mcp/news', 'make_live', { library: 'news', release: 1 })).toEqual({
      text: "news's release 1 is live.",
      isError: false,
    })
  })

  it('checks a webview’s library with the webview’s own kit, as its release is checked', async () => {
    const api = studio()
    const { publisher } = await sharedNews(api)
    const reel = { ...seat, id: 'reel', root: { id: 'caption', type: 'Text', bind: { text: 'reel.caption' } } }
    expect((await api.call(publisher, '/mcp/news.reels', 'validate_widget', { widget: reel })).isError).toBe(false)
    expect((await api.call(publisher, '/mcp/news', 'validate_widget', { widget: reel })).isError).toBe(true)
  })

  it('holds each tool to the role it needs: an editor saves, but is told who can publish', async () => {
    const api = studio()
    const publisher = await tokenFor('pat@example.com', 'publisher')
    const editor = await tokenFor('ed@example.com', 'editor')
    await api.send(publisher, 'POST', '/api/libraries', { id: 'news', name: 'News' })
    await api.send(publisher, 'PUT', '/api/libraries/news/access', {
      access: {
        shares: [
          { who: 'pat@example.com', role: 'publisher' },
          { who: 'ed@example.com', role: 'editor' },
        ],
      },
    })
    await api.send(publisher, 'PUT', '/api/builds/libraries/news', { apps: [{ name: 'Production', address: APP }] })
    expect(await api.tools(editor, '/mcp/news')).not.toContain('make_live')
    expect((await api.call(editor, '/mcp/news', 'save_draft', { library: 'news', widget: seat })).isError).toBe(false)
    expect(await api.call(editor, '/mcp/news', 'publish', { library: 'news' })).toEqual({
      text: expect.stringMatching(/^Only a publisher/),
      isError: true,
    })
    expect(await api.call(editor, '/mcp/news', 'list_drafts', { library: 'sport' })).toEqual({
      text: 'This connection is for news: connect to /mcp/sport for sport.',
      isError: true,
    })
  })

  it('refuses to save over drafts the studio saved since the agent read them, so neither is lost without a word', async () => {
    const publisher = await tokenFor('pat@example.com', 'publisher')
    let studioSaves = false
    const api = studio(async (key) => {
      if (!studioSaves || !key.endsWith('/drafts.json')) return
      studioSaves = false
      await api.send(publisher, 'PUT', '/api/libraries/news/drafts', { widgets: [{ ...seat, id: 'theirs' }], revision: 0 })
    })
    await api.send(publisher, 'POST', '/api/libraries', { id: 'news', name: 'News' })
    await api.send(publisher, 'PUT', '/api/builds/libraries/news', { apps: [{ name: 'Production', address: APP }] })
    studioSaves = true
    expect(await api.call(publisher, '/mcp/news', 'save_draft', { library: 'news', widget: seat })).toEqual({
      text: expect.stringMatching(/^Someone changed this library's widgets since you opened it/),
      isError: true,
    })
    const kept = JSON.parse((await api.call(publisher, '/mcp/news', 'list_drafts', { library: 'news' })).text) as Definition[]
    expect(kept.map((widget) => widget.id)).toEqual(['theirs'])
  })

  it('builds from a design as an editor: the look set as the kit’s tokens, a page saved as a layout, a picture kept', async () => {
    const api = studio()
    const { editor } = await sharedNews(api)
    expect(await api.call(editor, '/mcp/news', 'save_theme', { library: 'news', vars: { accent: '#0f766e' } })).toEqual({
      text: "Saved 1 token to news's look.",
      isError: false,
    })
    expect(JSON.parse((await api.call(editor, '/mcp/news', 'read_theme', { library: 'news' })).text)).toEqual({ '--w-accent': '#0f766e' })
    expect(await api.call(editor, '/mcp/news', 'save_layout', { library: 'news', layout: front })).toEqual({
      text: 'Saved layout front to news.',
      isError: false,
    })
    expect(JSON.parse((await api.call(editor, '/mcp/news', 'list_layouts', { library: 'news' })).text)).toEqual([front])
    expect((await api.call(editor, '/mcp/news', 'add_image', { library: 'news', name: 'crest.png', data: PIXEL })).text).toMatch(
      /^Kept crest.png in news's images. A widget draws it from https:\/\/api.example.com\/published\/news\/images\/crest\.\w{7}\.png$/,
    )
  })

  it('refuses a look, a layout or a picture that isn’t right, saying why in a sentence', async () => {
    const api = studio()
    const { editor } = await sharedNews(api)
    expect(await api.call(editor, '/mcp/news', 'save_theme', { library: 'news', vars: { '--w-glow': '#fff' } })).toEqual({
      text: "Not saved:\n--w-glow isn't one of the kit's tokens",
      isError: true,
    })
    expect(await api.call(editor, '/mcp/news', 'save_layout', { library: 'news', layout: { ...front, columns: 40 } })).toEqual({
      text: "Not saved: it isn't valid\nColumns must be a whole number from 1 to 24",
      isError: true,
    })
    expect(await api.call(editor, '/mcp/news', 'add_image', { library: 'news', name: 'crest.png', data: btoa('not a png') })).toEqual({
      text: 'Not kept: crest.png isn’t a png image: its bytes don’t start as one’s do.',
      isError: true,
    })
    expect(await api.call(editor, '/mcp/news', 'add_image', { library: 'news', url: 'https://localhost/crest.png' })).toMatchObject({
      text: expect.stringMatching(/^Not kept: https:\/\/localhost\/crest.png couldn't be read/),
      isError: true,
    })
  })

  it('lets a viewer read the look and the layouts, but tells them who can change them or keep a picture', async () => {
    const api = studio()
    const { viewer } = await sharedNews(api)
    expect((await api.call(viewer, '/mcp/news', 'read_theme', { library: 'news' })).isError).toBe(false)
    expect((await api.call(viewer, '/mcp/news', 'list_layouts', { library: 'news' })).isError).toBe(false)
    const refusal = 'Only an editor or a publisher can do this: you’re a viewer of news.'
    expect(await api.call(viewer, '/mcp/news', 'save_theme', { library: 'news', vars: { accent: '#0f766e' } })).toEqual({
      text: refusal,
      isError: true,
    })
    expect(await api.call(viewer, '/mcp/news', 'save_layout', { library: 'news', layout: front })).toEqual({ text: refusal, isError: true })
    expect(await api.call(viewer, '/mcp/news', 'add_image', { library: 'news', name: 'crest.png', data: PIXEL })).toEqual({
      text: `Not kept: ${refusal}`,
      isError: true,
    })
  })

  it('never offers preview_widget, as the API has no browser to draw in', async () => {
    const api = studio()
    const { publisher } = await sharedNews(api)
    expect(await api.tools(publisher, '/mcp/news')).not.toContain('preview_widget')
  })

  it('refuses to save over a look the studio saved since the agent read it', async () => {
    const publisher = await tokenFor('pat@example.com', 'publisher')
    let studioSaves = false
    const api = studio(async (key) => {
      if (!studioSaves || !key.endsWith('/theme.json')) return
      studioSaves = false
      await api.send(publisher, 'PUT', '/api/libraries/news/theme', { vars: { '--w-accent': '#b91c1c' }, revision: 0 })
    })
    await api.send(publisher, 'POST', '/api/libraries', { id: 'news', name: 'News' })
    await api.send(publisher, 'PUT', '/api/builds/libraries/news', { apps: [{ name: 'Production', address: APP }] })
    studioSaves = true
    expect(await api.call(publisher, '/mcp/news', 'save_theme', { library: 'news', vars: { accent: '#0f766e' } })).toEqual({
      text: expect.stringMatching(/^Someone changed this library's look since you opened it/),
      isError: true,
    })
    expect(JSON.parse((await api.call(publisher, '/mcp/news', 'read_theme', { library: 'news' })).text)).toEqual({ '--w-accent': '#b91c1c' })
  })
})
