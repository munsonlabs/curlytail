import { loadInBrowser, lookAtSite } from './browser'
import { publicText } from './fetch'
import { fontFaces } from './fonts'
import type { CssSummary, FetchedText, OnStep, PageAndSheets, PageWithCss, SiteRead, Tally } from './types'

/**
 * Reading a public website: its page, its CSS, and an outline of its markup, for a model to read. It only fetches
 * public addresses, redirects included.
 */

const MAX_STYLESHEETS = 6
/** The most read of a stylesheet, and of a page: a front page's markup runs to a megabyte or two, most of it script. */
const MAX_BYTES = 600_000
const MAX_PAGE_BYTES = 4_000_000

function tally(css: string, pattern: RegExp, limit: number): Tally {
  const counts = new Map<string, number>()
  for (const [, value] of css.matchAll(pattern)) {
    const key = value.trim().replace(/\s+/g, ' ')
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, limit)
}

/** What a site's CSS says of its look: its most used colours, fonts, radii and custom properties, each with how often. */
export function summariseCss(html: string, css: string): CssSummary {
  const themeColor = html.match(/<meta[^>]+name=["']theme-color["'][^>]+content=["']([^"']+)/i)?.[1]
  return {
    ...(themeColor && { themeColor }),
    colours: tally(css, /(#[0-9a-f]{3,8}\b|(?:rgb|hsl|oklch)a?\([^)]*\))/gi, 30),
    fonts: tally(css, /font-family\s*:\s*([^;}]+)/gi, 8),
    radii: tally(css, /border-radius\s*:\s*([^;}]+)/gi, 10),
    customProperties: tally(css, /(--[\w-]+\s*:\s*[^;}]{1,80})/g, 60),
    darkMode: /prefers-color-scheme\s*:\s*dark/i.test(css),
  }
}

/** Where a page's stylesheets are, as it links them: `rel="stylesheet"`, or with another word beside it (`preload stylesheet`). */
export function stylesheetHrefs(html: string): string[] {
  return [...html.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => tag)
    .filter((tag) => /rel=["']?[^"'>]*\bstylesheet/i.test(tag))
    .map((tag) => tag.match(/href=["']?([^"'\s>]+)/i)?.[1])
    .filter((href) => href !== undefined)
}

/** A public page fetched, and the first few stylesheets it links (one that fails is skipped). */
async function fetchPage(url: string, signal: AbortSignal | undefined): Promise<PageAndSheets> {
  const page = await publicText(url, signal, MAX_PAGE_BYTES)
  const hrefs = stylesheetHrefs(page.text).slice(0, MAX_STYLESHEETS)
  const linked = await Promise.all(hrefs.map((href) => publicText(new URL(href, page.url).href, signal, MAX_BYTES).catch(() => undefined)))
  return { page, sheets: linked.filter((sheet) => sheet !== undefined) }
}

/**
 * A public page and its linked stylesheets: fetched, or, when the site turns a plain request away (a 403 to anything
 * that isn't a browser), as a browser loads them (`browser.ts`, where Playwright is installed).
 */
async function pageAndSheets(url: string, signal: AbortSignal | undefined): Promise<PageAndSheets> {
  try {
    return await fetchPage(url, signal)
  } catch (error) {
    const loaded = await loadInBrowser(url, signal)
    if (!loaded) throw error
    return { page: loaded.page, sheets: loaded.sheets.slice(0, MAX_STYLESHEETS) }
  }
}

/**
 * A public page and all its CSS: its `<style>`s, and the first few stylesheets it links. `fonts` are the font files
 * that CSS brings (`fonts.ts`), each address made whole against the sheet it's written in.
 */
export async function pageCss(url: string, signal?: AbortSignal): Promise<PageWithCss> {
  const { page, sheets: linked } = await pageAndSheets(url, signal)
  const inline: FetchedText[] = [...page.text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(([, css]) => ({ url: page.url, text: css }))
  const sheets = [...inline, ...linked]
  const css = sheets.map((sheet) => sheet.text).join('\n')
  if (!css.trim()) throw new Error(`Found no CSS on ${page.url.href}.`)
  const fonts = sheets.flatMap((sheet) => fontFaces(sheet.text, sheet.url))
  return { page, css, fonts }
}

/** The most of an outline sent to the model: enough for a front page's kinds of card, each a few times over. */
const MAX_OUTLINE = 24_000
const MAX_TEXT = 60
const MAX_CLASS = 80

/** What says nothing of how a page is put together: code, vector art, and what's around the page rather than in it. */
const NOT_STRUCTURE = /<(script|style|svg|noscript|template|iframe|nav|footer)\b[\s\S]*?<\/\1>/gi
const COMMENTS = /<!--[\s\S]*?-->/g
/** An image's alternatives: the same picture again, for other screens. */
const SOURCES = /<source\b[^>]*>/gi

const shorten = (text: string, most: number) => (text.length > most ? `${text.slice(0, most)}…` : text)

/** The page's own content: its `<main>` when it has one, else its `<body>`, else all of it. One cut short has no end, so runs to the page's. */
function contentOf(html: string): string {
  const from = (tag: string) => {
    const open = html.search(new RegExp(`<${tag}\\b`, 'i'))
    const close = html.toLowerCase().lastIndexOf(`</${tag}>`)
    return open < 0 ? undefined : html.slice(open, close > open ? close : undefined)
  }
  return from('main') ?? from('body') ?? html
}

function bareTag(_tag: string, name: string, attributes: string): string {
  const classes = attributes
    .match(/\bclass\s*=\s*["']([^"']*)["']/i)?.[1]
    .trim()
    .replace(/\s+/g, ' ')
  return classes ? `<${name} class="${shorten(classes, MAX_CLASS)}">` : `<${name}>`
}

/**
 * An outline of a page's markup, for a model that can't see it drawn: its tags and their classes, its text cut short,
 * without scripts, styles, navigation or attributes, and no longer than `MAX_OUTLINE`.
 */
export function outlinePage(html: string): string {
  return contentOf(html.replace(COMMENTS, '').replace(NOT_STRUCTURE, '').replace(SOURCES, ''))
    .replace(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi, bareTag)
    .replace(/>([^<]+)</g, (_match, text: string) => `>${shorten(text.replace(/\s+/g, ' ').trim(), MAX_TEXT)}<`)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_OUTLINE)
}

/**
 * A public site, read for a model: where it ended up, an outline of its page, what its CSS says of its look, and
 * pictures of it. Looked at in a browser where there's one (`browser.ts`), the outline has the styles as they're drawn
 * and there are pictures; otherwise it's the page's markup alone, and no pictures. A site that turns away a plain
 * request (a 403 to anything that isn't a browser) is read as the browser drew it, with no CSS summed up (`look` null);
 * it fails only when the browser couldn't see it either.
 */
export async function readSite(url: string, signal?: AbortSignal, onStep: OnStep = () => {}): Promise<SiteRead> {
  onStep('Reading its styles')
  const [fetched, seen] = await Promise.all([
    pageCss(url, signal).then(
      (read) => ({ read, error: undefined }),
      (error: unknown) => ({ read: undefined, error }),
    ),
    lookAtSite(url, signal, onStep),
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
