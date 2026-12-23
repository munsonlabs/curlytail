import { fontFaces } from './css/fonts'
import { summariseCss } from './css/summary'
import { outlinePage } from './markup/outline'
import { stylesheetHrefs } from './markup/stylesheets'
import type { PublicFetching } from './public/fetch'
import type { FetchedText, OnStep, PageAndSheets, PageWithCss, SiteRead, SiteSeen } from './types'

// Reading a public website for a model: its page, its CSS and an outline of its markup, with what fetches given.

/** A headless browser's look at a page (`browser/headless.ts`): nothing where there's none. */
export interface Browser {
  lookAtSite(url: string, signal?: AbortSignal, onStep?: OnStep): Promise<SiteSeen | undefined>
  loadInBrowser(url: string, signal?: AbortSignal): Promise<PageAndSheets | undefined>
}

const NO_BROWSER: Browser = { lookAtSite: async () => undefined, loadInBrowser: async () => undefined }

const MAX_STYLESHEETS = 6
/** The most read of a stylesheet, and of a page: a front page's markup runs to a megabyte or two, most of it script. */
const MAX_BYTES = 600_000
const MAX_PAGE_BYTES = 4_000_000

/** The site reader over `fetching`, with `browser` where there's one. */
export function siteReader(fetching: PublicFetching, browser: Browser = NO_BROWSER) {
  /** A public page fetched, and the first few stylesheets it links (one that fails is skipped). */
  async function fetchPage(url: string, signal: AbortSignal | undefined): Promise<PageAndSheets> {
    const page = await fetching.publicText(url, signal, MAX_PAGE_BYTES)
    const hrefs = stylesheetHrefs(page.text).slice(0, MAX_STYLESHEETS)
    const linked = await Promise.all(hrefs.map((href) => fetching.publicText(new URL(href, page.url).href, signal, MAX_BYTES).catch(() => undefined)))
    return { page, sheets: linked.filter((sheet) => sheet !== undefined) }
  }

  /**
   * A public page and its linked stylesheets: fetched, or, when the site turns a plain request away (a 403 to anything
   * that isn't a browser), as a browser loads them (`browser/headless.ts`, where Playwright is installed).
   */
  async function pageAndSheets(url: string, signal: AbortSignal | undefined): Promise<PageAndSheets> {
    try {
      return await fetchPage(url, signal)
    } catch (error) {
      const loaded = await browser.loadInBrowser(url, signal)
      if (!loaded) throw error
      return { page: loaded.page, sheets: loaded.sheets.slice(0, MAX_STYLESHEETS) }
    }
  }

  /**
   * A public page and all its CSS: its `<style>`s, and the first few stylesheets it links. `fonts` are the font files
   * that CSS brings (`css/fonts.ts`), each address made whole against the sheet it's written in.
   */
  async function pageCss(url: string, signal?: AbortSignal): Promise<PageWithCss> {
    const { page, sheets: linked } = await pageAndSheets(url, signal)
    const inline: FetchedText[] = [...page.text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(([, css]) => ({ url: page.url, text: css }))
    const sheets = [...inline, ...linked]
    const css = sheets.map((sheet) => sheet.text).join('\n')
    if (!css.trim()) throw new Error(`Found no CSS on ${page.url.href}.`)
    const fonts = sheets.flatMap((sheet) => fontFaces(sheet.text, sheet.url))
    return { page, css, fonts }
  }

  /**
   * A public site, read for a model: where it ended up, an outline of its page, what its CSS says of its look, and
   * pictures of it. Looked at in a browser where there's one (`browser/headless.ts`), the outline has the styles as
   * they're drawn and there are pictures; otherwise it's the page's markup alone, and no pictures. A site that turns away
   * a plain request (a 403 to anything that isn't a browser) is read as the browser drew it, with no CSS summed up
   * (`look` null); it fails only when the browser couldn't see it either.
   */
  async function readSite(url: string, signal?: AbortSignal, onStep: OnStep = () => {}): Promise<SiteRead> {
    onStep('Reading its styles')
    const [fetched, seen] = await Promise.all([
      pageCss(url, signal).then(
        (read) => ({ read, error: undefined }),
        (error: unknown) => ({ read: undefined, error }),
      ),
      browser.lookAtSite(url, signal, onStep),
    ])
    const { read } = fetched
    const endedUp = read?.page.url.href ?? seen?.url
    // Neither a plain request nor the browser could read it.
    if (endedUp === undefined) throw fetched.error
    return {
      url: endedUp,
      outline: seen?.outline || (read ? outlinePage(read.page.text) : ''),
      drawn: Boolean(seen?.outline),
      look: read ? summariseCss(read.page.text, read.css) : null,
      shots: seen?.shots ?? [],
    }
  }

  return { readSite, pageCss, publicBytes: fetching.publicBytes }
}

export type SiteReader = ReturnType<typeof siteReader>
