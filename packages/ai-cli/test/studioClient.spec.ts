import { type IncomingMessage, type Server, createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { loadAppInNode } from '@curlytail/builds/node'
import { buildStudio } from '../src/studioClient'
import { installedApp } from './fixtures/installed'

const story = { version: 2, id: 'story', name: 'Story', root: { id: 'title', type: 'Text', props: { text: 'Rail strike called off' } } }
const front = { version: 1, id: 'front', kind: 'layout', name: 'Front', columns: 12, sections: [] }

// A studio's server of the test's own: what a library keeps, answered by path, and each change sent to it.
const KEPT: [RegExp, unknown][] = [
  [/\/drafts$/, { widgets: [story], revision: 1 }],
  [/\/layouts$/, { layouts: [front], revision: 1 }],
  [/\/theme$/, { vars: { '--w-accent': '#b91c1c' }, revision: 1 }],
  [/\/icons$/, { icons: {} }],
  [/\/extensions\//, { extensions: [] }],
]
const sent: { method: string; path: string; body: any }[] = []
let studio: Server
let base: string

const bodyOf = async (request: IncomingMessage) => {
  let text = ''
  for await (const chunk of request) text += String(chunk)
  return text ? JSON.parse(text) : undefined
}

beforeAll(async () => {
  studio = createServer(async (request, response) => {
    const path = new URL(request.url ?? '/', 'http://studio').pathname
    if (request.method !== 'GET') {
      sent.push({ method: request.method!, path, body: await bodyOf(request) })
      const answer = path.includes('/channels/') ? { channels: {} } : { release: { number: 3 } }
      return void response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(answer))
    }
    const kept = KEPT.find(([pattern]) => pattern.test(path))?.[1]
    response.writeHead(kept ? 200 : 404, { 'content-type': 'application/json' }).end(JSON.stringify(kept ?? { error: 'Not here' }))
  })
  await new Promise<void>((resolve) => studio.listen(0, '127.0.0.1', resolve))
  base = `http://127.0.0.1:${(studio.address() as AddressInfo).port}`
})
afterAll(() => studio.close())

describe('a studio as a build with no page open publishes to it', () => {
  it('sends the drafts, the layouts and the look in one release, made with the app’s kit, then puts it on Preview', async () => {
    const install = await installedApp()
    const loaded = await loadAppInNode(install.address)
    install.close()
    if (loaded.problem !== undefined) throw new Error(loaded.problem)
    expect(await buildStudio({ base, headers: {} }, loaded.app).publish('news', 'Built')).toEqual({ number: 3 })
    const [release, preview] = sent
    expect(release).toMatchObject({ method: 'POST', path: '/api/releases/news', body: { note: 'Built', layouts: [front], build: 'n1' } })
    expect(JSON.stringify(release!.body.publication)).toContain('#b91c1c')
    expect(JSON.stringify(release!.body.publication)).toContain('"story"')
    expect(preview).toMatchObject({ method: 'POST', path: '/api/releases/news/channels/preview', body: { release: 3 } })
  })
})
