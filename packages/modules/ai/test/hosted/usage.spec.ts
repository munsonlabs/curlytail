// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createHandler } from '@curlytail/server'
import ai from '@curlytail/ai/server'
import { newWidgetsRequest } from '@curlytail/ai/requests'
import type { Definition } from '@curlytail/core'
import { ACCEPT_PROGRESS } from '../../src/own-login/readAnswer'
import { kit, ofType } from '../fixtures'
import { MADE_UP_KEY, standInClaudeApi } from './claudeApi'

const seat: Definition = {
  version: 2,
  id: 'seat',
  name: 'Seat',
  match: ofType('seat'),
  root: { id: 'card', type: 'Card', children: [{ id: 'name', type: 'Text', bind: { text: 'seat.name' } }] },
}
const widgetsAsked = () =>
  newWidgetsRequest({
    prompt: 'A seat card',
    kit,
    samples: [{ id: 'a', type: 'seat' }],
    sampleKey: (each) => (each as { id: string }).id,
    widgets: [],
  })

// Storage kept in memory for the test, so a day's use is there for the next request to read.
function memoryStorage() {
  const files = new Map<string, string>()
  return {
    read: async (key: string) => files.get(key),
    readBytes: async () => undefined,
    write: async (key: string, text: string) => void files.set(key, text),
    writeBytes: async () => {},
    list: async (folder: string) => [...files.keys()].filter((key) => key.startsWith(`${folder}/`)),
    remove: async (key: string) => void files.delete(key),
  }
}

// A studio's API holding a key, with roles: each request signed in as the person `x-who` names, `ada` its admin. With
// `waitUntil`, it's a Worker's.
function api(env: Record<string, string> = {}, waitUntil?: (work: Promise<unknown>) => void) {
  const storage = memoryStorage()
  const handler = createHandler({
    auth: (request) => {
      const person = request.headers.get('x-who')!
      return { person, role: 'editor', admin: person === 'ada@example.com' }
    },
    modules: [ai],
  })
  return async (who: string, path: string, body?: unknown, accept = 'application/json') =>
    (await handler.fetch(
      new Request(`https://api.example.com${path}`, {
        method: body === undefined ? 'GET' : 'POST',
        headers: { 'content-type': 'application/json', 'x-who': who, accept },
        ...(body !== undefined && { body: JSON.stringify(body) }),
      }),
      { storage, env: { ANTHROPIC_API_KEY: MADE_UP_KEY, ...env }, waitUntil },
    ))!
}

const answer = () => ({ text: JSON.stringify({ widgets: [seat], note: 'A seat card' }), usage: { input_tokens: 1000, output_tokens: 200 } })

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the API’s own AI, kept in bounds', () => {
  it('counts each answer against whoever asked, by job and tokens, and the studio reads a day’s use: everyone’s to an admin', async () => {
    standInClaudeApi(answer)
    const ask = api()
    await ask('bo@example.com', '/api/ai/widgets', widgetsAsked())
    await ask('bo@example.com', '/api/ai/widgets', widgetsAsked())
    await ask('ada@example.com', '/api/ai/widgets', widgetsAsked())
    const day = new Date().toISOString().slice(0, 10)
    const spent = { answers: 2, input: 2000, output: 400, cacheRead: 0, cacheWrite: 0 }
    expect(await (await ask('ada@example.com', '/api/ai/usage')).json()).toEqual({
      day,
      usage: { 'bo@example.com': { widgets: spent }, 'ada@example.com': { widgets: { ...spent, answers: 1, input: 1000, output: 200 } } },
    })
    expect(await (await ask('bo@example.com', `/api/ai/usage?day=${day}`)).json()).toEqual({ day, usage: { 'bo@example.com': { widgets: spent } } })
  })

  it('counts an answer the Claude API broke off part way, as what it wrote was paid for', async () => {
    standInClaudeApi(() => ({ ...answer(), breaks: true }))
    const ask = api()
    const broken = await ask('bo@example.com', '/api/ai/widgets', widgetsAsked())
    expect(broken.status).toBe(500)
    const { today } = (await (await ask('bo@example.com', '/api/ai/hosted')).json()) as { today: { used: number } }
    expect(today.used).toBe(1001)
  })

  it('says where a person stands today, against the limit where AI_DAILY_LIMIT sets one', async () => {
    standInClaudeApi(answer)
    const ask = api({ AI_DAILY_LIMIT: '5000' })
    await ask('bo@example.com', '/api/ai/widgets', widgetsAsked())
    const { today } = (await (await ask('bo@example.com', '/api/ai/hosted')).json()) as { today: Record<string, unknown> }
    expect(today).toEqual({ used: 1200, limit: 5000, resetsAt: expect.stringMatching(/T00:00:00\.000Z$/) })
  })

  it('tells a person past the day’s limit so, and when it resets, asking the Claude API nothing; others are still answered', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-23T19:00:00Z') })
    const asked = standInClaudeApi(answer)
    const ask = api({ AI_DAILY_LIMIT: '1000' })
    await ask('bo@example.com', '/api/ai/widgets', widgetsAsked())
    const refused = await ask('bo@example.com', '/api/ai/widgets', widgetsAsked())
    expect([refused.status, refused.headers.get('retry-after')]).toEqual([429, String(5 * 3600)])
    expect(await refused.json()).toEqual({
      error: 'You’ve used today’s AI: 1,200 of 1,000 tokens. It resets at midnight UTC, in 5 hours.',
      resetsAt: '2026-12-24T00:00:00.000Z',
    })
    expect(asked).toHaveLength(1)
    expect((await ask('ada@example.com', '/api/ai/widgets', widgetsAsked())).status).toBe(200)
  })

  it('holds the most an answer can write against the limit while it’s written, so answers asked at once can’t all start under it', async () => {
    let letGo!: () => void
    const writing = new Promise<void>((resolve) => (letGo = resolve))
    const asked = standInClaudeApi(async () => {
      await writing
      return answer()
    })
    const ask = api({ AI_DAILY_LIMIT: '50000' })
    const first = ask('bo@example.com', '/api/ai/widgets', widgetsAsked())
    await vi.waitFor(() => expect(asked).toHaveLength(1))
    const second = await ask('bo@example.com', '/api/ai/widgets', widgetsAsked())
    expect([second.status, ((await second.json()) as { error: string }).error]).toEqual([429, expect.stringContaining('still being written')])
    letGo()
    expect((await first).status).toBe(200)
    expect((await ask('bo@example.com', '/api/ai/widgets', widgetsAsked())).status).toBe(200)
  })

  it('lets go of the hold of an answer the studio stopped, on a Worker too, which would stop the letting go with the request', async () => {
    let letGo!: () => void
    const writing = new Promise<void>((resolve) => (letGo = resolve))
    const asked = standInClaudeApi(async () => {
      await writing
      return answer()
    })
    const keptRunning: Promise<unknown>[] = []
    const ask = api({ AI_DAILY_LIMIT: '50000' }, (work) => keptRunning.push(work))
    const stopped = await ask('bo@example.com', '/api/ai/widgets', widgetsAsked(), ACCEPT_PROGRESS)
    await vi.waitFor(() => expect(asked).toHaveLength(1))
    await stopped.body!.cancel()
    letGo()
    expect(keptRunning).toHaveLength(1)
    await Promise.all(keptRunning)
    expect((await ask('bo@example.com', '/api/ai/widgets', widgetsAsked())).status).toBe(200)
  })

  it('answers nothing while AI_DAILY_LIMIT is set wrong, and says so, rather than taking it for no limit', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const asked = standInClaudeApi(answer)
    for (const wrong of ['0', '500k', '-1']) {
      const ask = api({ AI_DAILY_LIMIT: wrong })
      const refused = await ask('bo@example.com', '/api/ai/widgets', widgetsAsked())
      const said = expect.stringContaining(`AI_DAILY_LIMIT is "${wrong}"`)
      expect([refused.status, await refused.json()]).toEqual([503, { error: said }])
      expect(await (await ask('bo@example.com', '/api/ai/hosted')).json()).toMatchObject({ today: { problem: said } })
    }
    expect(asked).toEqual([])
  })
})
