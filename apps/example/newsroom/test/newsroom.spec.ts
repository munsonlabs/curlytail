import { type Browser, type Page, chromium } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test'
import { type Servers, startServers } from './devServers'

const EMAIL = 'desk-editor@example.com'
const FROM_THE_STUDIO = 'Follow the scheme'
const FROM_THE_DESK = 'Keep for later'
const WAIT = { timeout: 30_000 }

async function until(what: string, holds: () => Promise<boolean>, timeout = 30_000) {
  const by = Date.now() + timeout
  while (!(await holds().catch(() => false))) {
    if (Date.now() > by) throw new Error(`${what} never happened in ${timeout / 1000}s`)
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
}

// The library's drafts as the API has them, asked with the token the newsroom signed in for.
const savedDrafts = (page: Page, api: string) =>
  page.evaluate(async (address) => {
    const kept = Object.keys(sessionStorage).find((key) => key.startsWith('oidc.user:'))!
    const { access_token: token } = JSON.parse(sessionStorage.getItem(kept)!) as { access_token: string }
    return (await fetch(`${address}/api/libraries/example/drafts`, { headers: { Authorization: `Bearer ${token}` } })).text()
  }, api)

async function relabelFollow(page: Page, label: string) {
  await page.locator('[data-node-id="follow"]').first().click(WAIT)
  await page.getByLabel('Label', { exact: true }).fill(label)
  await page.keyboard.press('Tab')
  await page.locator('[data-node-id="follow"]', { hasText: label }).first().waitFor(WAIT)
}

let servers: Servers | undefined
let browser: Browser | undefined
let page: Page
beforeAll(async () => {
  ;[servers, browser] = await Promise.all([startServers(), chromium.launch()])
  page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  // A first visit's tour waits for a pause, which a slow machine can leave between the steps.
  await page.addInitScript(() => localStorage.setItem('curlytail-editor:tour-seen', '1'))
})
afterAll(async () => {
  await browser?.close()
  await servers?.close()
})

describe('the example’s newsroom, holding the studio', () => {
  it('has an API that lets in nobody without the newsroom’s provider’s token', async () => {
    expect((await fetch(`${servers!.api}/api/libraries`)).status).toBe(401)
  })

  it('signs a person in through its stand-in provider before its desk', async () => {
    await page.goto(`${servers!.newsroom}/desk`)
    await page.getByLabel('Email').fill(EMAIL)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await page.waitForURL(`${servers!.newsroom}/desk`, WAIT)
    await page.getByText(EMAIL).waitFor(WAIT)
    await page.getByText('There’s no example library yet', { exact: false }).waitFor(WAIT)
  })

  it('holds the whole studio under /studio/, which makes a library from the feed’s app', async () => {
    const { newsroom, feed } = servers!
    await page.getByRole('link', { name: 'Studio', exact: true }).click()
    await page.getByRole('button', { name: 'New library' }).first().click(WAIT)
    await page.getByLabel('Name').fill('Example')
    await page.getByRole('textbox', { name: 'Its app' }).fill(`${feed}/curlytail`)
    await page.getByText(/is installed there\./).waitFor(WAIT)
    await page.getByRole('button', { name: 'Create' }).click()
    await page.getByText('Rail strike called off').first().waitFor(WAIT)
    expect(page.url()).toBe(`${newsroom}/studio/libraries/example`)
    expect(await page.title(), 'the newsroom keeps its title').toBe('Example newsroom')
    expect(await page.locator('.studio-panel > .editor-app').count(), 'the studio is in the newsroom’s panel').toBe(1)
    expect(await page.locator('.app-head-mark').count(), 'the studio has no mark of its own').toBe(0)
    expect(await page.getByRole('button', { name: /^Theme:/ }).count(), 'nor a theme to pick').toBe(0)
  })

  it('saves an edit in the studio’s editor through the API, with the newsroom’s token', async () => {
    await page.goto(`${servers!.newsroom}/studio/edit/example/pull-quote`)
    await relabelFollow(page, FROM_THE_STUDIO)
    await until('the studio’s edit saved', async () => (await savedDrafts(page, servers!.api)).includes(FROM_THE_STUDIO))
  })

  it('has the editor alone in a panel on its desk, in Simple mode, saving with its own Save', async () => {
    await page.getByRole('link', { name: 'Desk', exact: true }).click()
    await page.locator('[data-node-id="follow"]', { hasText: FROM_THE_STUDIO }).first().waitFor(WAIT)
    expect(await page.getByRole('radio', { name: 'Simple' }).getAttribute('aria-checked')).toBe('true')
    await relabelFollow(page, FROM_THE_DESK)
    expect(await savedDrafts(page, servers!.api), 'nothing’s saved until Save').not.toContain(FROM_THE_DESK)
    // The panel's own, not the card's bookmark of the same name.
    await page.getByText('Save', { exact: true }).click()
    await page.getByText('Saved', { exact: true }).waitFor(WAIT)
    expect(await savedDrafts(page, servers!.api)).toContain(FROM_THE_DESK)
  })

  it('opens the desk’s save in the studio, and goes back to the desk', async () => {
    await page.goto(`${servers!.newsroom}/studio/edit/example/pull-quote`)
    await page.locator('[data-node-id="follow"]', { hasText: FROM_THE_DESK }).first().waitFor(WAIT)
    await page.goBack()
    await page.waitForURL(`${servers!.newsroom}/desk`, WAIT)
    await page.locator('[data-node-id="follow"]', { hasText: FROM_THE_DESK }).first().waitFor(WAIT)
  })
})
