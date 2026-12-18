// @vitest-environment node
import { type Server, createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { MODELS, evaluate } from '@curlytail/ai/node'
import { kit, ofType } from '../fixtures'
import { standIn } from './fakes'

const seat: Definition = {
  version: 2,
  id: 'seat',
  name: 'Seat',
  match: ofType('seat'),
  root: { id: 'card', type: 'Card', children: [{ id: 'name', type: 'Text', bind: { text: 'seat.name' } }] },
}
const FEEDS: Record<string, unknown[]> = {
  '/seats.json': [
    { id: 'a', type: 'seat', name: 'Hartlepool' },
    { id: 'b', type: 'seat', name: 'Bury' },
  ],
  '/mixed.json': [
    { id: 'c', type: 'seat', name: 'Wells' },
    { id: 'd', type: 'swing', name: 'Hove' },
  ],
}

let feeds: Server
let at: string
beforeAll(async () => {
  feeds = createServer((request, response) => {
    const list = FEEDS[request.url ?? '']
    if (!list) return void response.writeHead(500).end()
    response.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ items: list }))
  })
  await new Promise<void>((resolve) => feeds.listen(0, '127.0.0.1', resolve))
  at = `http://127.0.0.1:${(feeds.address() as AddressInfo).port}`
})
afterAll(() => feeds.close())
afterEach(() => delete process.env.CURLYTAIL_AI_MODEL)

const app = { kit, version: 'b1' }

describe('eval: a library built for each feed and scored, with nothing saved', () => {
  it('scores each feed, one that can’t be built failed with its reason while the rest still run, and a total', async () => {
    const { ask } = standIn(() => ({ widgets: [seat], note: 'Seats' }))
    const heard: unknown[] = []
    const feedsAsked = [`${at}/seats.json`, `${at}/down.json`, `${at}/mixed.json`]
    const { scores, total } = await evaluate({
      feeds: feedsAsked,
      app,
      site: 'example.com',
      tools: { ask },
      onThisMachine: true,
      onScored: (scored) => heard.push(scored),
    })
    expect(scores).toEqual([
      expect.objectContaining({ feed: `${at}/seats.json`, site: 'example.com', tries: 1, widgets: 1, samples: 2, samplesDrawn: 2 }),
      { feed: `${at}/down.json`, error: `${at}/down.json answered 500` },
      expect.objectContaining({ feed: `${at}/mixed.json`, widgets: 1, samples: 2, samplesDrawn: 1 }),
    ])
    expect(heard).toEqual(scores)
    expect(total).toMatchObject({ feeds: 3, built: 2, tries: 2, widgets: 2, samples: 4, samplesDrawn: 3 })
  })

  it('counts every try, the one sent back with what would make it better too', async () => {
    const thumbnailBeside = {
      id: 'row',
      type: 'Stack',
      props: { direction: 'row' },
      children: [
        { id: 'image', type: 'Image', style: { width: '200px', 'flex-shrink': '0' } },
        { id: 'name', type: 'Text', bind: { text: 'seat.name' } },
      ],
    }
    const { ask, asked } = standIn(() => ({ widgets: [{ ...seat, root: thumbnailBeside }] }))
    const { scores } = await evaluate({ feeds: [`${at}/seats.json`], app, tools: { ask }, onThisMachine: true })
    expect(asked).toHaveLength(2)
    expect(scores[0]).toMatchObject({ tries: 2 })
  })

  it('asks with the app’s own examples for the rules, as the studio’s page does', async () => {
    const { ask, asked } = standIn(() => ({ widgets: [seat] }))
    await evaluate({
      feeds: [`${at}/seats.json`],
      app: { ...app, ai: { guide: { bindPath: 'seat.title' } } },
      tools: { ask },
      onThisMachine: true,
    })
    expect(asked[0]!.system).toContain('("seat.title")')
  })

  it('asks the model the AI’s settings name for new widgets, and scores as failed what never fits', async () => {
    const { ask, asked } = standIn(() => ({ widgets: [{ ...seat, root: { id: 'card', type: 'Nope' } }] }))
    process.env.CURLYTAIL_AI_MODEL = 'claude-sonnet-5-5'
    const { scores } = await evaluate({ feeds: [`${at}/seats.json`], app, tools: { ask }, onThisMachine: true })
    expect(asked.map((each) => each.model)).toEqual(['claude-sonnet-5-5', 'claude-sonnet-5-5', 'claude-sonnet-5-5'])
    expect(scores[0]).toMatchObject({ error: expect.stringMatching(/^Gave up on the widgets after 3 tries/) })
    delete process.env.CURLYTAIL_AI_MODEL
    const asking = standIn(() => ({ widgets: [seat] }))
    await evaluate({ feeds: [`${at}/seats.json`], app, tools: { ask: asking.ask }, onThisMachine: true })
    expect(asking.asked[0]!.model).toBe(MODELS.widgets.claude.model)
  })

  it('reads no feed on this machine unless told the feeds are named here', async () => {
    const { ask } = standIn(() => ({ widgets: [seat] }))
    const { scores } = await evaluate({ feeds: [`${at}/seats.json`], app, tools: { ask } })
    expect(scores).toEqual([{ feed: `${at}/seats.json`, error: "127.0.0.1 isn't on the public internet." }])
  })
})
