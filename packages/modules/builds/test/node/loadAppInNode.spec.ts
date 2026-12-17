// @vitest-environment node
import { createHash } from 'node:crypto'
import { type Server, createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { loadAppInNode } from '@curlytail/builds/node'

// An install as a site serves it: app.json, and a version's studio entry, which takes Curlytail from whatever loads it.
const ENTRY = `const { createKit } = await globalThis.__curlytail.load('@curlytail/core')
import { samples } from './chunks/samples.js'
export default { id: 'news', kit: createKit({ id: 'news' }), samples, sampleKey: (story) => story.slug }`

let files: Record<string, string>
const asked: string[] = []
let site: Server
let address: string

const appJson = (version: string, more: string[] = []) =>
  JSON.stringify({
    format: 1,
    id: 'news',
    name: 'News',
    version,
    base: `${version}/`,
    files: ['studio/index.js', 'studio/chunks/samples.js', ...more],
  })

function install(version: string, more: string[] = []) {
  files['/curlytail/app.json'] = appJson(version, more)
  files[`/curlytail/${version}/studio/index.js`] = ENTRY
  files[`/curlytail/${version}/studio/chunks/samples.js`] = `export const samples = [{ slug: 'rail-${version}' }]`
}

beforeAll(async () => {
  site = createServer((request, response) => {
    asked.push(request.url ?? '')
    const file = files[request.url ?? '']
    if (file === undefined) return void response.writeHead(404).end()
    response.writeHead(200, { 'content-type': request.url?.endsWith('.json') ? 'application/json' : 'text/javascript' }).end(file)
  })
  await new Promise<void>((resolve) => site.listen(0, '127.0.0.1', resolve))
  address = `http://127.0.0.1:${(site.address() as AddressInfo).port}/curlytail`
})
afterAll(() => site.close())

const cached = () => mkdtempSync(join(tmpdir(), 'curlytail-apps-'))

describe('an app loaded in Node from where it’s installed', () => {
  it('is its studio entry, run with this process’s Curlytail, with its app.json’s id, version and its own samples', async () => {
    files = {}
    install('v1')
    const read = await loadAppInNode(`${address}/`, { cache: cached() })
    if (read.problem !== undefined) throw new Error(read.problem)
    expect(read.app).toMatchObject({ id: 'news', name: 'News', version: 'v1', address, samples: [{ slug: 'rail-v1' }], widgets: [] })
    expect(read.app.kit.id).toBe('news')
    expect(read.app.sampleKey?.({ slug: 'a' })).toBe('a')
  })

  it('has its label, and each webview’s page whole from where it’s installed, as a studio’s page has them', async () => {
    files = {}
    install('v7')
    files['/curlytail/app.json'] = JSON.stringify({ ...JSON.parse(appJson('v7')), label: '7.0.0', webviews: { 'story-page': '../pages/story/' } })
    const read = await loadAppInNode(address, { cache: cached() })
    if (read.problem !== undefined) throw new Error(read.problem)
    expect(read.app).toMatchObject({ label: '7.0.0', webviewPages: { 'story-page': new URL('../pages/story/', `${address}/`).href } })
  })

  it('keeps a version’s scripts in the cache and loads them once, and a version installed since at the next call', async () => {
    files = {}
    install('v2')
    const cache = cached()
    asked.length = 0
    await loadAppInNode(address, { cache })
    await loadAppInNode(address, { cache })
    expect(asked.filter((url) => url.includes('/studio/'))).toEqual(['/curlytail/v2/studio/index.js', '/curlytail/v2/studio/chunks/samples.js'])
    const kept = readdirSync(cache, { recursive: true }).map(String)
    expect(kept.some((path) => path.endsWith(join('news', 'v2', 'studio', 'chunks', 'samples.js')))).toBe(true)
    install('v3')
    const read = await loadAppInNode(address, { cache })
    expect(read.problem ?? read.app.samples).toEqual([{ slug: 'rail-v3' }])
  })

  it('runs the scripts the app has, never a file already where they’d be kept', async () => {
    files = {}
    install('v10')
    const cache = cached()
    const kept = join(cache, createHash('sha256').update(address).digest('hex').slice(0, 16), 'news', 'v10', 'studio', 'chunks')
    mkdirSync(kept, { recursive: true })
    writeFileSync(join(kept, 'samples.js'), `export const samples = [{ slug: 'planted' }]`)
    const read = await loadAppInNode(address, { cache })
    expect(read.problem ?? read.app.samples).toEqual([{ slug: 'rail-v10' }])
  })

  it('keeps apart two installs claiming the same id and version from different addresses', async () => {
    files = {}
    install('v8')
    files['/elsewhere/app.json'] = files['/curlytail/app.json']
    files['/elsewhere/v8/studio/index.js'] = ENTRY
    files['/elsewhere/v8/studio/chunks/samples.js'] = `export const samples = [{ slug: 'claimed' }]`
    const cache = cached()
    const first = await loadAppInNode(address, { cache })
    const second = await loadAppInNode(address.replace('/curlytail', '/elsewhere'), { cache })
    expect([first.problem ?? first.app.samples, second.problem ?? second.app.samples]).toEqual([[{ slug: 'rail-v8' }], [{ slug: 'claimed' }]])
  })

  it('refuses a version that would climb out of its folder', async () => {
    files = {}
    files['/curlytail/app.json'] = JSON.stringify({ ...JSON.parse(appJson('v9')), version: '../../v9' })
    expect((await loadAppInNode(address, { cache: cached() })).problem).toBe(
      `${address}/app.json names its version "../../v9": a version is letters, digits, dots, dashes and pluses.`,
    )
  })

  it('keeps nothing whose name climbs out of its folder', async () => {
    files = {}
    install('v4', ['studio/../../outside.js'])
    const cache = cached()
    asked.length = 0
    await loadAppInNode(address, { cache })
    expect(asked.some((url) => url.includes('outside'))).toBe(false)
  })

  it('says why, in a sentence, when there’s no app there or its build has no studio entry', async () => {
    files = {}
    expect(await loadAppInNode(address, { cache: cached() })).toEqual({ problem: `${address}/app.json answered 404.` })
    files['/curlytail/app.json'] = JSON.stringify({ format: 1, id: 'news', version: 'v5', files: [] })
    expect((await loadAppInNode(address, { cache: cached() })).problem).toBe(
      `${address}/app.json names no studio/index.js: build the app again with its studio entry.`,
    )
    files['/curlytail/app.json'] = appJson('v6')
    expect((await loadAppInNode(address, { cache: cached() })).problem).toBe(`${address}/v6/studio/index.js answered 404.`)
  })
})
