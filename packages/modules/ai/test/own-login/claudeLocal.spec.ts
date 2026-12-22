// @vitest-environment node
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vite-plus/test'
import {
  type AskProgress,
  askClaude,
  type JsonHandlers,
  jsonMiddleware,
  jsonRoutes,
  type LocalServer,
  sameToken,
  serveLocal,
} from '../../src/own-login'
import { type ClaudeEvent, createProgress } from '../../src/own-login/claude/claudeStream'
import { lineReader } from '../../src/own-login/lines'

const SITE = 'https://tool.example'

/** A request to the local server: its token and its site, left out by giving `''`. */
interface CallOptions extends RequestInit {
  token?: string
  origin?: string
  headers?: Record<string, string>
}
const handlers: JsonHandlers = {
  '/api/echo': (body) => ({ echoed: body }),
  '/api/broken': () => {
    throw new Error('It broke')
  },
  '/api/refused': () => {
    throw Object.assign(new Error('Say what to echo'), { status: 400 })
  },
  '/api/slow': (body, signal, progress) => {
    progress({ step: 'Reading' })
    progress({ step: 'Writing' })
    return { done: true }
  },
}

describe('jsonRoutes', () => {
  const app = jsonRoutes(handlers, { maxBodyBytes: 100, label: 'test' })
  const post = (path: string, body: string, type = 'application/json') =>
    app.request(path, { method: 'POST', body, headers: { 'content-type': type } })

  it('answers a JSON POST with its handler’s JSON', async () => {
    expect(await (await post('/api/echo', '{"a":1}')).json()).toEqual({ echoed: { a: 1 } })
  })

  it('refuses what isn’t JSON, as a cross-site text/plain POST would be, and anything too big', async () => {
    expect((await post('/api/echo', '{}', 'text/plain')).status).toBe(415)
    expect((await post('/api/echo', JSON.stringify({ x: 'y'.repeat(200) }))).status).toBe(413)
  })

  it('answers a throw as { error }, logged with its label, and takes only POSTs', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = await post('/api/broken', '{}')
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ error: 'It broke' })
    expect(log).toHaveBeenCalledWith('[test] It broke')
    expect((await app.request('/api/echo')).status).toBe(405)
    log.mockRestore()
  })

  it('answers a throw carrying a 4xx status with it, as what the caller got wrong, and logs nothing', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = await post('/api/refused', '{}')
    expect([response.status, await response.json()]).toEqual([400, { error: 'Say what to echo' }])
    expect(log).not.toHaveBeenCalled()
    log.mockRestore()
  })

  it('sends progress a line at a time, then the answer, to a request that accepts NDJSON', async () => {
    const lines = async (path: string) => {
      const response = await app.request(path, {
        method: 'POST',
        body: '{}',
        headers: { 'content-type': 'application/json', accept: 'application/x-ndjson' },
      })
      expect(response.headers.get('content-type')).toBe('application/x-ndjson')
      return (await response.text())
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line))
    }
    expect(await lines('/api/slow')).toEqual([{ progress: { step: 'Reading' } }, { progress: { step: 'Writing' } }, { answer: { done: true } }])
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await lines('/api/broken')).toEqual([{ error: 'It broke' }])
    log.mockRestore()
    // Without it, the answer alone.
    expect(await (await post('/api/slow', '{}')).json()).toEqual({ done: true })
  })
})

describe('reading the stream', () => {
  it('splits chunks into whole lines', () => {
    const lines: string[] = []
    const reader = lineReader((line) => lines.push(line))
    reader.push('{"a":')
    reader.push('1}\n{"b"')
    reader.push(':2}')
    reader.end()
    expect(lines).toEqual(['{"a":1}', '{"b":2}'])
  })

  it('hears thinking, then the answer being written', () => {
    const heard: AskProgress[] = []
    const progress = createProgress((fields) => heard.push(fields))
    const event = (e: ClaudeEvent['event']) => progress({ type: 'stream_event', event: e })
    const answerTool = { type: 'tool_use', name: 'StructuredOutput' }
    event({ type: 'content_block_start', content_block: { type: 'thinking' } })
    event({ type: 'content_block_delta', delta: { type: 'thinking_delta' } })
    event({ type: 'content_block_start', content_block: answerTool })
    event({ type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: '{"wid' } })
    event({ type: 'content_block_delta', delta: { type: 'input_json_delta', partial_json: 'gets":[' } })
    event({ type: 'content_block_start', content_block: { type: 'thinking' } })
    progress({ type: 'result' })
    expect(heard).toEqual([
      { stage: 'thinking' },
      { stage: 'writing' },
      { stage: 'writing', written: '{"wid' },
      { stage: 'writing', written: '{"widgets":[' },
    ])
  })
})

describe('jsonMiddleware', () => {
  it('answers its own paths and passes the rest on', async () => {
    const middleware = jsonMiddleware(handlers)
    const server = createServer((req, res) => middleware(req, res, () => res.end('next')))
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const at = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    expect(await (await fetch(`${at}/elsewhere`)).text()).toBe('next')
    const echoed = await fetch(`${at}/api/echo`, { method: 'POST', body: '[1]', headers: { 'content-type': 'application/json' } })
    expect(await echoed.json()).toEqual({ echoed: [1] })
    server.close()
  })
})

describe('serveLocal', () => {
  let served: LocalServer
  beforeAll(
    async () => (served = await serveLocal({ app: jsonRoutes(handlers), port: 0, token: 'secret', origins: [SITE], ping: () => ({ name: 'test' }) })),
  )
  afterAll(() => served.server.close())
  const call = (path: string, { token = 'secret', origin = SITE, ...init }: CallOptions = {}) =>
    fetch(`${served.url}${path}`, {
      ...init,
      headers: { ...(origin && { origin }), ...(token && { authorization: `Bearer ${token}` }), ...init.headers },
    })

  it('listens on 127.0.0.1, and pings for the token and the sites it was given', async () => {
    expect(served.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
    const response = await call('/api/ping')
    expect(response.headers.get('access-control-allow-origin')).toBe(SITE)
    expect(response.headers.get('access-control-allow-private-network')).toBe('true')
    expect(await response.json()).toEqual({ ok: true, name: 'test' })
  })

  it('turns away a wrong or missing token, and a site it wasn’t given', async () => {
    expect(await (await call('/api/ping', { token: 'wrong' })).json()).toEqual({ error: 'Wrong or missing token' })
    expect((await call('/api/ping', { token: '' })).status).toBe(401)
    expect((await call('/api/ping', { origin: 'https://elsewhere.example' })).status).toBe(403)
  })

  it('lets a browser ask first, without the token, then serves the app’s routes', async () => {
    const preflight = await call('/api/echo', { method: 'OPTIONS', token: '', headers: { 'access-control-request-method': 'POST' } })
    expect(preflight.status).toBe(204)
    expect(preflight.headers.get('access-control-allow-headers')).toContain('authorization')
    const echoed = await call('/api/echo', { method: 'POST', body: '{"b":2}', headers: { 'content-type': 'application/json' } })
    expect(await echoed.json()).toEqual({ echoed: { b: 2 } })
  })

  it('compares tokens whatever their length', () => {
    expect(sameToken('secret', 'secret')).toBe(true)
    expect(sameToken('secre', 'secret')).toBe(false)
  })
})

describe('askClaude', () => {
  // A stand-in `claude` on the PATH: it writes the arguments and what it was sent, then answers as `claude -p` does.
  let folder: string
  const path = process.env.PATH
  beforeAll(() => {
    folder = mkdtempSync(join(tmpdir(), 'fake-claude-'))
    const script = join(folder, 'claude')
    writeFileSync(
      script,
      `#!/usr/bin/env node
let input = ''
process.stdin.on('data', (c) => (input += c)).on('end', () => {
  const args = process.argv.slice(2)
  const sent = JSON.parse(input).message.content
  if (sent === 'fail') return console.log(JSON.stringify({ type: 'result', is_error: true, result: 'Out of credit' }))
  console.log(JSON.stringify({ type: 'system' }))
  if (args.includes('--include-partial-messages'))
    console.log(JSON.stringify({ type: 'stream_event', event: { type: 'content_block_start', content_block: { type: 'tool_use' } } }))
  console.log(JSON.stringify({ type: 'result', structured_output: { sent, model: args[args.indexOf('--model') + 1], schema: JSON.parse(args[args.indexOf('--json-schema') + 1]) } }))
})
`,
    )
    chmodSync(script, 0o755)
    process.env.PATH = `${folder}${delimiter}${path}`
  })
  afterAll(() => {
    process.env.PATH = path
    rmSync(folder, { recursive: true, force: true })
  })

  it('sends the content and resolves the structured output, checked against the schema it was given', async () => {
    const schema = { type: 'object' }
    expect(await askClaude({ system: 'Be brief.', content: 'Hello', schema, model: 'claude-haiku-5-5', effort: 'low' })).toEqual({
      sent: 'Hello',
      model: 'claude-haiku-5-5',
      schema,
    })
  })

  it('asks for the answer as it is written only when someone listens', async () => {
    const heard: AskProgress[] = []
    await askClaude({ system: '', content: 'Hi', schema: {}, model: 'm', effort: 'low', onProgress: (p) => heard.push(p) })
    expect(heard).toEqual([{ stage: 'writing' }])
  })

  it('rejects with what Claude Code said went wrong', async () => {
    await expect(askClaude({ system: '', content: 'fail', schema: {}, model: 'm', effort: 'low' })).rejects.toThrow('Out of credit')
  })
})
