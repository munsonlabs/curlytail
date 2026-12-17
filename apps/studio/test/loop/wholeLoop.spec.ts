// @vitest-environment node
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { type Browser, type Page, chromium } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { type Loop, startLoop } from './devServers'
import { publishLibrary } from './publish'

const EDITED = 'Keep for later'
const WAIT = { timeout: 30_000 }

// A step that fails says which, in a sentence, before why.
async function step<T>(what: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run()
  } catch (error) {
    throw new Error(`The loop broke where ${what}: ${(error as Error).message}`, { cause: error })
  }
}

async function until(what: string, holds: () => Promise<boolean>, timeout = 60_000) {
  const by = Date.now() + timeout
  while (!(await holds().catch(() => false))) {
    if (Date.now() > by) throw new Error(`${what} never happened in ${timeout / 1000}s`)
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
}

let loop: Loop | undefined
let browser: Browser | undefined
beforeAll(async () => {
  ;[loop, browser] = await Promise.all([startLoop(), chromium.launch()])
}, 120_000)
afterAll(async () => {
  await browser?.close()
  await loop?.close()
}, 60_000)

describe('the whole loop, in a browser', () => {
  it('edits a widget of the app’s kit in the studio, publishes it, and the app draws it', async () => {
    const { studio, feed, folder } = loop!
    const page: Page = await browser!.newPage({ viewport: { width: 1280, height: 900 } })
    // A first visit's tour waits for a pause, which a slow machine can leave between the loop's steps.
    await page.addInitScript(() => localStorage.setItem('curlytail-editor:tour-seen', '1'))
    const asked: string[] = []
    page.on('request', (request) => asked.push(request.url()))

    await step('the feed installs its kit at /curlytail/', () =>
      until('the feed’s app.json', async () => (await fetch(`${feed}/curlytail/app.json`)).ok),
    )

    await step('the studio makes a library, names the feed’s address as its app, and starts it with the template', async () => {
      await page.goto(studio)
      await page.getByRole('button', { name: 'New library' }).first().click(WAIT)
      await page.getByLabel('Name').fill('Stories')
      await page.getByRole('button', { name: 'Create' }).click()
      await page.getByRole('heading', { name: 'This library names no app' }).waitFor(WAIT)
      await page.getByRole('textbox', { name: 'Address' }).fill(`${feed}/curlytail`)
      await page.getByRole('button', { name: 'Save' }).click()
      await page.getByRole('button', { name: 'Apply template' }).first().click(WAIT)
      await page.getByText('Rail strike called off').first().waitFor(WAIT)
      expect(asked, 'the studio asked the feed for its kit').toContain(`${feed}/curlytail/studio/index.js`)
    })

    await step('a prop is edited in the editor and saved through the studio’s server', async () => {
      await page.getByText('Article card').first().click()
      await page.locator('[data-node-id="save"]').first().click(WAIT)
      await page.getByLabel('Label', { exact: true }).fill(EDITED)
      await page.keyboard.press('Tab')
      await page.locator('[data-node-id="save"]', { hasText: EDITED }).first().waitFor(WAIT)
      await until('the draft saved', async () => (await (await fetch(`${studio}/api/libraries/stories/drafts`)).text()).includes(EDITED))
    })

    await step('the library is published through the studio’s server to /published/', async () => {
      await publishLibrary(loop!, 'stories')
      const index = join(folder, 'data', 'published', 'stories', 'index.json')
      expect(existsSync(index), 'the studio’s server wrote the index into its folder').toBe(true)
      expect((await fetch(`${studio}/published/stories/index.json`)).status, 'the studio serves the index at /published/').toBe(200)
    })

    await step('the feed, reloaded, draws the edited widget from what the studio published', async () => {
      const app = await browser!.newPage()
      const read: string[] = []
      app.on('request', (request) => read.push(request.url()))
      await app.goto(feed)
      await app.locator('[data-story="rail-strike"] [data-node-id="save"]', { hasText: EDITED }).waitFor(WAIT)
      expect(read, 'the feed read the index the studio published').toContain(`${studio}/published/stories/index.json`)
    })
  }, 240_000)
})
