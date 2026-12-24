import type { Browser, BrowserType, Page } from 'playwright'
import { assertPublic } from '../public/address'
import type { FetchedText, OnStep, PageAndSheets, Shot, SiteSeen } from '../types'
import { clearOverlays, outlineDrawn } from './in-page'
import { openPublicProxy } from './publicProxy'

// A public website as it's drawn in a headless browser, so a model gets its real sizes, weights and colours.

interface Viewport {
  width: number
  height: number
}

const WIDE: Viewport = { width: 1280, height: 1500 }
const PHONE: Viewport = { width: 390, height: 1500 }
/** How far down each is pictured, a screen at a time: a front page's sidebar, authors and carousels are below its top. */
const WIDE_SCREENS = 3
const PHONE_SCREENS = 2
/** How long a page gets to load, then to draw what its scripts add. */
const LOAD_MS = 20_000
const SETTLE_MS = 2500
/** The most of an outline sent to the model. */
const MAX_OUTLINE = 45_000

const chromiumIfInstalled = (): Promise<BrowserType | undefined> =>
  import('playwright').then(
    (playwright) => playwright.chromium,
    () => undefined,
  )

// WebRTC sends UDP, which no proxy carries: kept to the proxy, it reaches nothing.
const PROXIED_WEBRTC_ONLY = '--force-webrtc-ip-handling-policy=disable_non_proxied_udp'

/**
 * Chromium launched to reach the internet only through a proxy that lets it reach public addresses alone
 * (`publicProxy.ts`), and `close`, which closes both. Nothing when the browser won't launch.
 */
async function launchKeptPublic(chromium: BrowserType): Promise<{ browser: Browser; close: () => void } | undefined> {
  const proxy = await openPublicProxy()
  const browser = await chromium.launch({ proxy: { server: proxy.server }, args: [PROXIED_WEBRTC_ONLY] }).catch(() => undefined)
  if (!browser) {
    proxy.close()
    return undefined
  }
  const close = () => {
    proxy.close()
    void browser.close().catch(() => {})
  }
  return { browser, close }
}

async function shot(page: Page): Promise<Shot> {
  const picture = await page.screenshot({ type: 'jpeg', quality: 70 })
  return { mediaType: 'image/jpeg', data: picture.toString('base64') }
}

async function shotsOf(page: Page, viewport: Viewport, screens: number): Promise<Shot[]> {
  await page.setViewportSize(viewport)
  const shots: Shot[] = []
  for (let screen = 0; screen < screens; screen++) {
    await page.evaluate((top) => window.scrollTo(0, top), screen * viewport.height)
    // What loads as it's scrolled to (its pictures) gets a moment.
    await page.waitForTimeout(500)
    shots.push(await shot(page))
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  return shots
}

/**
 * `url` opened in a page of `browser`, drawn and settled. `watch(page)` is told of the page before it loads. A page
 * the site answers with an error (a 403 to a browser it takes for a robot, its "access restricted" page) isn't the
 * site's, so it throws rather than be read.
 */
async function openPage(browser: Browser, url: string, watch: (page: Page) => void = () => {}): Promise<Page> {
  // A service worker would answer the page's requests from what it kept: the page is read as the network sends it.
  const context = await browser.newContext({ viewport: WIDE, serviceWorkers: 'block' })
  const page = await context.newPage()
  watch(page)
  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: LOAD_MS })
  if (response && !response.ok()) throw new Error(`${url} answered ${response.status()} in a browser too`)
  await page.waitForTimeout(SETTLE_MS)
  await page.evaluate(clearOverlays)
  return page
}

/**
 * What `use(browser)` answers, in a browser opened for it and closed after: nothing where there's no browser (Playwright
 * not installed, or its browser not downloaded), or it couldn't do it (an abort is still thrown). `url`, the page it
 * opens where it opens one, must be public.
 */
async function inBrowser<Answer>(
  url: string | undefined,
  signal: AbortSignal | undefined,
  use: (browser: Browser) => Promise<Answer>,
): Promise<Answer | undefined> {
  const chromium = await chromiumIfInstalled()
  if (!chromium) return undefined
  if (url) await assertPublic(new URL(url))
  const launched = await launchKeptPublic(chromium)
  if (!launched) return undefined
  const { browser, close } = launched
  signal?.addEventListener('abort', close)
  try {
    return await use(browser)
  } catch (error) {
    if (signal?.aborted) throw error
    return undefined
  } finally {
    signal?.removeEventListener('abort', close)
    close()
  }
}

/**
 * A public site as a browser draws it: `{ url, outline, shots }`, its page's outline with its drawn styles (at a
 * phone's width, where most pages are read) and pictures of it wide and on a phone. Nothing where there's no browser to
 * look with, or the page wouldn't open in it.
 */
export function lookAtSite(url: string, signal?: AbortSignal, onStep: OnStep = () => {}): Promise<SiteSeen | undefined> {
  return inBrowser(url, signal, async (browser) => {
    onStep('Opening the page')
    const page = await openPage(browser, url)
    onStep('Looking at it on a wide screen')
    const wide = await shotsOf(page, WIDE, WIDE_SCREENS)
    onStep('Looking at it on a phone')
    const phone = await shotsOf(page, PHONE, PHONE_SCREENS)
    onStep('Reading how it’s laid out')
    const outline = await page.evaluate(outlineDrawn, MAX_OUTLINE)
    return { url: page.url(), outline, shots: [...wide, ...phone] }
  })
}

/**
 * A public page as a browser loads it, for a site that turns away a plain request: `{ page: { url, text }, sheets }`,
 * its markup once drawn, and each stylesheet the browser loaded for it as `{ url, text }`. Nothing where there's no
 * browser, or the page wouldn't open in it either.
 */
export function loadInBrowser(url: string, signal?: AbortSignal): Promise<PageAndSheets | undefined> {
  return inBrowser(url, signal, async (browser) => {
    const loading: Promise<FetchedText | undefined>[] = []
    const page = await openPage(browser, url, (opened) =>
      opened.on('response', (response) => {
        if (response.request().resourceType() !== 'stylesheet' || !response.ok()) return
        loading.push(
          response.text().then(
            (text) => ({ url: new URL(response.url()), text }),
            () => undefined,
          ),
        )
      }),
    )
    const sheets = (await Promise.all(loading)).filter((sheet) => sheet !== undefined)
    return { page: { url: new URL(page.url()), text: await page.content() }, sheets }
  })
}

/**
 * A picture of the first element in a page's body, as a PNG, the page made of `html` and drawn `width` wide: what it
 * loads, its pictures and fonts, comes only from public addresses. Nothing where there's no browser, or it wouldn't draw.
 */
export function pictureOfMarkup(html: string, width: number, signal?: AbortSignal): Promise<Shot | undefined> {
  return inBrowser(undefined, signal, async (browser) => {
    const context = await browser.newContext({ viewport: { width, height: WIDE.height }, serviceWorkers: 'block' })
    const page = await context.newPage()
    await page.setContent(html, { waitUntil: 'load', timeout: LOAD_MS })
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const picture = await page.locator('body > :first-child').screenshot({ type: 'png' })
    return { mediaType: 'image/png', data: picture.toString('base64') }
  })
}
