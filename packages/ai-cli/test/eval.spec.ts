import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { summariseCss } from '@munsonlabs/sitereader'
import type { AiTools, Ask } from '@curlytail/ai/node'
import { run } from '../src/cli'
import { installedApp } from './fixtures/installed'

const story = {
  version: 2,
  id: 'story',
  name: 'Story',
  match: [{ path: 'type', op: 'equals', value: 'story' }],
  root: { id: 'title', type: 'Text', props: { text: 'A story' } },
}
const stories = [
  { id: 'rail', type: 'story', title: 'Rail strike called off' },
  { id: 'tide', type: 'story', title: 'Tide turns' },
]

let install: Awaited<ReturnType<typeof installedApp>>
beforeAll(async () => (install = await installedApp({ '/feed.json': JSON.stringify(stories) })))
afterAll(() => install.close())

// A stand-in for the model, the same widget whatever it's asked, and for reading a site, so nothing's fetched but the
// feeds served on this machine, which eval reads as whoever runs it named them.
const ask: Ask = async () => ({ widgets: [story], note: 'Stories' })
const site = {
  readSite: async (url: string) => ({ url, outline: '', drawn: false, look: summariseCss('', ''), shots: [] }),
} as unknown as AiTools['site']

describe('curlytail-ai eval', () => {
  it('prints a score for each feed and a total, a feed that fails said with its reason, and ends with 1 when one did', async () => {
    const said: string[] = []
    const feeds = [`${install.origin}/feed.json`, `${install.origin}/missing.json`]
    expect(
      await run(['eval', ...feeds, '--app', install.address, '--site', 'example.com'], { out: (line) => said.push(line), tools: { ask, site } }),
    ).toBe(1)
    expect(said).toEqual([
      `example.com (${feeds[0]}): 1 widget, 0 components used 0 times, 0 variants; draws 1 of 1 kind and 2 of 2 samples; 0 repeated pieces left; 1 try`,
      `${feeds[1]}: failed, ${feeds[1]} answered 404`,
      'Total, 1 of 2 feeds built: 1 widget, 0 components used 0 times, 0 variants; draws 1 of 1 kind and 2 of 2 samples; 0 repeated pieces left; 1 try',
    ])
  })

  it('prints the scores as JSON with --json, ending with 0 when every feed built', async () => {
    const said: string[] = []
    expect(
      await run(['eval', `${install.origin}/feed.json`, '--app', install.address, '--json'], {
        out: (line) => said.push(line),
        tools: { ask, site },
      }),
    ).toBe(0)
    expect(JSON.parse(said[0]!)).toMatchObject({ scores: [{ widgets: 1, samplesDrawn: 2 }], total: { feeds: 1, built: 1 } })
  })

  it('says what was typed wrong, in a sentence', async () => {
    const said: string[] = []
    const err = (line: string) => said.push(line)
    expect(await run(['eval', '--app', install.address], { err })).toBe(1)
    expect(await run(['eval', 'feed.json', '--app', install.address], { err })).toBe(1)
    expect(await run(['eval', `${install.origin}/feed.json`], { err })).toBe(1)
    expect(said).toEqual([
      'Name a feed to build for: curlytail-ai eval <feed address>… --app <address>.',
      "A feed is an http or https address: feed.json isn't one.",
      'Name the app whose kit it uses: --app, the address of the folder its app.json is in.',
    ])
  })
})
