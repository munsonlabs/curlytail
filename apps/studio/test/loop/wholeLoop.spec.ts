// @vitest-environment node
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { type Browser, type Page, chromium } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { type Loop, startLoop } from './devServers'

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
  it('edits a widget of the app’s kit in the studio, publishes it as a release and makes it live, and the app draws it', async () => {
    const { studio, api, feed, folder } = loop!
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
      await page.getByLabel('Name').fill('Example')
      await page.getByRole('textbox', { name: 'Its app' }).fill(`${feed}/curlytail`)
      await page.getByText(/is installed there\./).waitFor(WAIT)
      await page.getByRole('button', { name: 'Create' }).click()
      await page.getByText('Rail strike called off').first().waitFor(WAIT)
      expect(asked, 'the studio asked the feed for its kit').toContain(`${feed}/curlytail/studio/index.js`)
    })

    await step('a prop is edited in the editor and saved through the studio’s API', async () => {
      await page.getByRole('button', { name: 'Pull quote', exact: true }).first().click()
      await page.locator('[data-node-id="follow"]').first().click(WAIT)
      await page.getByLabel('Label', { exact: true }).fill(EDITED)
      await page.keyboard.press('Tab')
      await page.locator('[data-node-id="follow"]', { hasText: EDITED }).first().waitFor(WAIT)
      await until('the draft saved', async () => (await (await fetch(`${api}/api/libraries/example/drafts`)).text()).includes(EDITED))
    })

    await step('the library starts its own story page, a webview of the feed’s app', async () => {
      await page.goto(`${studio}/libraries/example/webviews`)
      await page.getByRole('button', { name: 'Start Story page' }).click(WAIT)
      await page.waitForURL(`${studio}/libraries/example.story-page`, WAIT)
      await page.goto(`${studio}/edit/example/pull-quote`)
    })

    await step('Publish in the editor puts the drafts on Preview as release 1, and Make it live points Live at it', async () => {
      await page.getByRole('button', { name: 'Publish' }).first().click(WAIT)
      await page.getByRole('textbox', { name: 'What changed' }).fill('Keep for later')
      await page.getByRole('button', { name: 'Publish' }).last().click()
      await page.getByText('Published release 1, on Preview').first().waitFor(WAIT)
      expect(existsSync(join(folder, 'data', 'published', 'example', 'index.preview.json')), 'Preview points at the release').toBe(true)
      await page.getByRole('button', { name: 'Make it live' }).click()
      await page.getByText('Release 1 is live').first().waitFor(WAIT)
      const live = (await (await fetch(`${api}/published/example/index.json`)).json()) as { release: number; widgets: { file: string }[] }
      expect(live.release, 'the API serves Live’s index at /published/').toBe(1)
      expect(live.widgets[0]?.file, 'each widget is the release’s, which never changes').toMatch(/^versions\/1\/widgets\//)
    })

    const app = await browser!.newPage()
    await step('the feed reads what’s live from the API its install names, and draws the edited widget', async () => {
      const read: string[] = []
      app.on('request', (request) => read.push(request.url()))
      await app.goto(feed)
      await app.locator('[data-story="mayor-quote"] [data-node-id="follow"]', { hasText: EDITED }).waitFor(WAIT)
      expect(read, 'the feed read its install').toContain(`${feed}/curlytail/app.json`)
      expect(read, 'the feed read the index the API its install names published').toContain(`${api}/published/example/index.json`)
    })

    await step('the feed loads its next page as it’s scrolled to the end, and stops at the last', async () => {
      await until('the feed’s last story', async () => {
        await app.evaluate(() => scrollTo(0, document.body.scrollHeight))
        return (await app.locator('.timeline-end', { hasText: 'That’s everything for now.' }).count()) > 0
      })
      expect(await app.locator('[data-story="ferry-timetable"]').count(), 'the last page’s last story is drawn').toBe(1)
    })

    await step('a story opens on the story page installed beside the feed, its parts read from the API', async () => {
      await app.locator('[data-story="rail-strike"] [data-node-id="title"]').click()
      await app.waitForURL(/\/curlytail\/webviews\/story-page\/\?library=example&story=rail-strike$/, WAIT)
      await app.locator('[data-widget="story-page-header"] [data-node-id="title"]', { hasText: 'Rail strike called off' }).waitFor(WAIT)
    })
  }, 240_000)
})
