import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, describe, expect, it, vi } from 'vite-plus/test'
import type { Tunnel } from '@curlytail/ai/node'
import { type Running, run } from '../src/cli'
import pkg from '../package.json' with { type: 'json' }

const STUDIO = 'https://studio.example.com'

interface Served {
  url: string
  token: string
  said: string[]
  stopped: Promise<number>
}

const stopping = new AbortController()

// `curlytail-ai serve …` on a free port, once it's said where it is.
async function serving(args: string[], { tunnel, env = {} }: { tunnel?: Running['tunnel']; env?: Record<string, string> } = {}) {
  const said: string[] = []
  let ready: (value: void) => void
  const printed = new Promise<void>((resolve) => (ready = resolve))
  const stopped = run(['serve', '--port', '0', ...args], {
    out: (line) => (said.push(line), line.includes('Token') && ready()),
    err: (line) => said.push(line),
    tunnel,
    env,
    signal: stopping.signal,
  })
  await Promise.race([printed, stopped])
  const at = (label: string) => said.join('\n').match(new RegExp(`${label}\\s+(\\S+)`))?.[1] ?? ''
  return { url: at('URL'), token: at('Token'), said, stopped }
}

afterAll(() => stopping.abort())

const call = ({ url, token }: Pick<Served, 'url' | 'token'>, path: string, { origin = STUDIO, auth = token } = {}) =>
  fetch(`${url}${path}`, { headers: { origin, ...(auth && { authorization: `Bearer ${auth}` }) } })

const post = ({ url, token }: Pick<Served, 'url' | 'token'>, path: string, body: unknown, origin: string) =>
  fetch(`${url}${path}`, {
    method: 'POST',
    headers: { origin, authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })

// A studio of the test's own, with no libraries yet.
async function emptyStudio() {
  const studio = createServer((_, response) => response.writeHead(200, { 'content-type': 'application/json' }).end('{"libraries":[]}'))
  await new Promise<void>((resolve) => studio.listen(0, '127.0.0.1', resolve))
  stopping.signal.addEventListener('abort', () => studio.close())
  return `http://127.0.0.1:${(studio.address() as AddressInfo).port}`
}

describe('curlytail-ai serve', () => {
  it('prints an address on 127.0.0.1 and a token, and its ping says its version, the AI it asks and its routes', async () => {
    const served = await serving(['--origin', `${STUDIO}/`])
    expect(served.url).toMatch(/^http:\/\/127\.0\.0\.1:\d+$/)
    expect(served.token.length).toBeGreaterThan(20)
    const answer = await call(served, '/api/ping')
    expect(answer.headers.get('access-control-allow-origin')).toBe(STUDIO)
    expect(await answer.json()).toEqual({
      ok: true,
      version: pkg.version,
      ai: 'claude',
      routes: expect.arrayContaining(['/api/widgets', '/api/layout']),
    })
  })

  it('says the AI and model --ai and --model chose, as its ping does', async () => {
    const served = await serving(['--origin', STUDIO, '--ai', 'codex', '--model', 'gpt-test'])
    expect(served.said[0]).toMatch(/^Curlytail AI is running on your Codex \(ChatGPT\) login, asking gpt-test for everything\./)
    expect((await (await call(served, '/api/ping')).json()).ai).toBe('codex')
  })

  it('answers 401 without its token, and refuses any site but the one given', async () => {
    const served = await serving(['--origin', STUDIO])
    expect((await call(served, '/api/ping', { auth: '' })).status).toBe(401)
    expect((await call(served, '/api/ping', { auth: 'wrong' })).status).toBe(401)
    expect((await call(served, '/api/ping', { origin: 'https://elsewhere.example.com' })).status).toBe(403)
  })

  it('keeps the token CURLYTAIL_AI_TOKEN gives, and builds for --studio, answering its pages too', async () => {
    const served = await serving(['--studio', STUDIO, '--app', 'https://app.example.com/curlytail'], {
      env: { CURLYTAIL_AI_TOKEN: 'kept-between-runs-for-the-test' },
    })
    expect(served.token).toBe('kept-between-runs-for-the-test')
    expect((await (await call(served, '/api/ping')).json()).routes).toEqual(expect.arrayContaining(['/api/build', '/api/build/status']))
  })

  it('builds only with the apps it was started with, as their code runs on this machine', async () => {
    const studio = await emptyStudio()
    const served = await serving(['--studio', studio, '--app', 'https://app.example.com/curlytail/'])
    expect(served.said.join('\n')).toContain('with only the apps at https://app.example.com/curlytail.')
    const build = { prompt: 'Scores', library: 'sport', app: 'https://elsewhere.example.com/curlytail', login: 'Bearer editor' }
    const { job } = (await (await post(served, '/api/build', build, studio)).json()) as { job: string }
    await vi.waitFor(async () =>
      expect(await (await post(served, '/api/build/status', { job }, studio)).json()).toMatchObject({
        status: 'failed',
        error: "This AI loads only the apps it was started with (--app), and https://elsewhere.example.com/curlytail isn't one.",
      }),
    )
  })

  it('builds for a studio and its app on this machine, reading their feeds here too, as dev servers run them', async () => {
    const studio = await emptyStudio()
    const served = await serving([
      '--origin',
      'http://localhost:5197',
      '--studio',
      studio,
      '--app',
      'http://localhost:5320/curlytail',
      '--on-this-machine',
    ])
    expect(served.said.join('\n')).toContain('with only the apps at http://localhost:5320/curlytail, reading feeds on this machine too.')
    expect((await call(served, '/api/ping', { origin: 'http://localhost:5197' })).status).toBe(200)
    expect((await call(served, '/api/ping', { origin: studio })).status).toBe(200)
  })

  it('prints the tunnel’s public address, and stops, saying why, when the tunnel drops', async () => {
    let drop: (code: number | null) => void = () => {}
    let closed = false
    const tunnel = async (url: string, { onStop }: { onStop?: (code: number | null) => void } = {}): Promise<Tunnel> => {
      drop = onStop!
      expect(url).toMatch(/^http:\/\/127\.0\.0\.1:/)
      return { url: 'https://quiet-words.trycloudflare.com', close: () => (closed = true) }
    }
    const served = await serving(['--origin', STUDIO, '--tunnel'], { tunnel })
    expect(served.said.join('\n')).toContain('URL    https://quiet-words.trycloudflare.com')
    drop(1)
    expect(await served.stopped).toBe(1)
    expect(served.said.at(-1)).toMatch(/^The tunnel stopped \(1\)/)
    expect(closed).toBe(false)
  })

  it('says what was typed wrong in a sentence, and ends with 1', async () => {
    const said: string[] = []
    const typed = (args: string[]) => run(['serve', ...args], { out: () => {}, err: (line) => said.push(line), env: {} })
    expect(await typed([])).toBe(1)
    expect(await typed(['--origin', 'ftp://studio.example.com'])).toBe(1)
    expect(await typed(['--origin', STUDIO, '--port', 'many'])).toBe(1)
    expect(await typed(['--origin', STUDIO, '--ai', 'gpt'])).toBe(1)
    expect(await typed(['--studio', STUDIO])).toBe(1)
    expect(await typed(['--studio', STUDIO, '--app', 'app.example.com'])).toBe(1)
    expect(await typed(['--studio', STUDIO, '--app', 'https://app.example.com/curlytail', '--on-this-machine', '--tunnel'])).toBe(1)
    expect(await run(['serve', '--origin', STUDIO], { err: (line) => said.push(line), env: { CURLYTAIL_AI_TOKEN: 'short' } })).toBe(1)
    expect(said).toEqual([
      'Name the studio whose pages it answers: --origin https://studio.example.com. It answers no other site.',
      "--origin is the studio's address, http or https: ftp://studio.example.com isn't one.",
      "--port is a number from 0 to 65535: many isn't one.",
      "--ai is claude or codex: gpt isn't one.",
      'A build runs its app’s code on this machine: name each app it may load, --app https://app.example.com/curlytail.',
      "--app is where an app is installed, http or https: app.example.com isn't one.",
      '--on-this-machine lets a build read feeds on this machine, so it never runs with --tunnel, open to the internet.',
      "CURLYTAIL_AI_TOKEN is at least 24 characters, so it can't be guessed: make a longer one.",
    ])
  })

  it('shows how it’s used, ending with 0 when asked and 1 for a command it hasn’t got', async () => {
    const said: string[] = []
    expect(await run(['--help'], { out: (line) => said.push(line) })).toBe(0)
    expect(await run(['make-coffee'], { out: () => {} })).toBe(1)
    expect(said[0]).toMatch(/^Usage:\n {2}curlytail-ai serve --origin/)
  })
})
