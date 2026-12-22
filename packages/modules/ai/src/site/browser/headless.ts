import type { Browser, BrowserType, Page, Route } from 'playwright'
import { assertPublic, isPublicHost } from '../public/address'
import type { FetchedText, OnStep, PageAndSheets, Shot, SiteSeen } from '../types'
import { clearOverlays, outlineDrawn } from './in-page'

/**
 * Looking at a public website as it's drawn, in a headless browser (Playwright, where it's installed): pictures of
 * its page, wide and on a phone, and an outline of what's on it with the styles the browser worked out, so a model
 * gets its real sizes, weights and colours rather than class names. Without Playwright there's nothing to look with,
 * and `lookAtSite` answers nothing: the page's markup (`markup/outline.ts`) is all there is.
 */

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

/** Keeps a page to the public internet: a request to anywhere else (this machine, its network) is dropped. */
async function onlyPublic(route: Route): Promise<void> {
  const { protocol, hostname } = new URL(route.request().url())
  const open = protocol === 'data:' || protocol === 'blob:' || ((protocol === 'http:' || protocol === 'https:') && (await isPublicHost(hostname)))
  await (open ? route.continue() : route.abort())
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
  const context = await browser.newContext({ viewport: WIDE })
  await context.route('**/*', onlyPublic)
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
 * not installed, or its browser not downloaded), or it couldn't do it (an abort is still thrown). `url` must be public.
 */
async function inBrowser<Answer>(
  url: string,
  signal: AbortSignal | undefined,
  use: (browser: Browser) => Promise<Answer>,
): Promise<Answer | undefined> {
  const chromium = await chromiumIfInstalled()
  if (!chromium) return undefined
  await assertPublic(new URL(url))
  const browser = await chromium.launch().catch(() => undefined)
  if (!browser) return undefined
  const close = () => void browser.close().catch(() => {})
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
