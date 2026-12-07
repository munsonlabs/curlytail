import type { Browser, BrowserType, Page, Route } from 'playwright'
import { assertPublic, isPublicHost } from './address'
import type { FetchedText, OnStep, PageAndSheets, Shot, SiteSeen } from './types'

/**
 * Looking at a public website as it's drawn, in a headless browser (Playwright, where it's installed): pictures of
 * its page, wide and on a phone, and an outline of what's on it with the styles the browser worked out, so a model
 * gets its real sizes, weights and colours rather than class names. Without Playwright there's nothing to look with,
 * and `lookAtSite` answers nothing: the page's markup (`site.ts`) is all there is.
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

/**
 * Run in the page: takes away what sits over it (consent banners, sign-up dialogs, sticky bars), so the pictures and
 * the outline are of the page itself.
 */
function clearOverlays(): void {
  const OVER = '[aria-modal="true"], dialog, [id*="consent" i], [class*="consent" i], [id*="cookie" i], [class*="cookie" i], [id*="onetrust" i]'
  document.querySelectorAll(OVER).forEach((element) => element.remove())
  for (const element of document.querySelectorAll('body *')) {
    const { position } = getComputedStyle(element)
    if (position === 'fixed' || position === 'sticky') element.remove()
  }
  for (const element of [document.documentElement, document.body]) element.style.setProperty('overflow', 'visible', 'important')
}

/** An element of the drawn outline: its tag, its size where that says something, its own text and its styles. */
interface OutlineNode {
  tag: string
  size: string
  text?: string
  styles: string[]
  children: OutlineNode[]
}

/**
 * Run in the page: an outline of what's drawn in its main content. Each element is its tag, its size where it's a
 * picture or a box of its own, its text cut short, and the styles that make it look as it does: type where it differs
 * from its parent's, and its own background, border, corners, padding, margins and layout, and where it sits when it's laid
 * over something.
 */
function outlineDrawn(max: number): string {
  const SKIPPED = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'IFRAME', 'NAV', 'FOOTER', 'SOURCE', 'LINK', 'META', 'BR', 'HEAD'])
  const PICTURES = new Set(['IMG', 'VIDEO', 'SVG', 'PICTURE', 'CANVAS'])
  const TYPE = ['font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-transform', 'color']
  const PLAIN: Record<string, string> = { 'font-style': 'normal', 'letter-spacing': 'normal', 'text-transform': 'none' }
  const SIDES = ['top', 'right', 'bottom', 'left'] as const
  const cut = (text: string, most: number) => (text.length > most ? `${text.slice(0, most)}…` : text)
  const px = (value: string) => Math.round(parseFloat(value))
  // The most of a margin that's room between things; more is a page centring itself, or pushing a thing aside.
  const MAX_MARGIN = 64

  const drawn = (box: DOMRect, style: CSSStyleDeclaration) =>
    style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0 && box.width > 1 && box.height > 1
  const ownText = (element: Element) =>
    [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => (node.textContent ?? '').trim())
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()

  /** Type an element with text of its own sets apart from its parent's: what makes a headline a headline. */
  function typeOf(style: CSSStyleDeclaration, parent: CSSStyleDeclaration | undefined): string[] {
    const said = (name: string) => (name === 'font-family' ? style.fontFamily.split(',')[0].trim() : style.getPropertyValue(name))
    return TYPE.filter((name) => style.getPropertyValue(name) !== parent?.getPropertyValue(name) && said(name) !== PLAIN[name]).map(
      (name) => `${name}:${said(name)}`,
    )
  }

  /** A box's own look and layout: what makes a card a card, or a badge a badge. */
  function boxOf(style: CSSStyleDeclaration): string[] {
    const parts: string[] = []
    if (style.backgroundColor !== 'rgba(0, 0, 0, 0)') parts.push(`background:${style.backgroundColor}`)
    for (const side of SIDES) {
      const width = px(style.getPropertyValue(`border-${side}-width`))
      if (width) parts.push(`border-${side}:${width}px ${style.getPropertyValue(`border-${side}-color`)}`)
    }
    if (px(style.borderTopLeftRadius)) parts.push(`border-radius:${style.borderTopLeftRadius}`)
    if (style.padding !== '0px') parts.push(`padding:${style.padding}`)
    // The room it keeps from what's beside it, where that's a gap and not a page centring itself (a margin of auto).
    const margins = SIDES.map((side) => px(style.getPropertyValue(`margin-${side}`)))
    if (margins.some(Boolean) && margins.every((margin) => Math.abs(margin) <= MAX_MARGIN)) parts.push(`margin:${style.margin}`)
    if (style.display.includes('flex')) parts.push(`flex:${style.flexDirection}`, ...(px(style.gap) ? [`gap:${style.gap}`] : []))
    if (style.display.includes('grid'))
      parts.push(`grid:${style.gridTemplateColumns.split(' ').length} columns`, ...(px(style.gap) ? [`gap:${style.gap}`] : []))
    // Laid over something (a flag on a picture): the edges it's near and how far in, so it's inset as the page insets
    // it. The far edges are only the rest of the box.
    if (style.position === 'absolute') {
      const near = SIDES.filter((side) => Math.abs(px(style[side])) <= MAX_MARGIN)
      parts.push('position:absolute', ...near.map((side) => `${side}:${style[side]}`))
    }
    if (style.boxShadow !== 'none') parts.push('shadow')
    return parts
  }

  /** A picture: its size, which is its shape, and its corners. */
  const pictureOf = (tag: string, size: string, style: CSSStyleDeclaration): OutlineNode => ({
    tag,
    size,
    styles: px(style.borderTopLeftRadius) ? [`border-radius:${style.borderTopLeftRadius}`] : [],
    children: [],
  })

  /** An element as a node of the outline, or nothing when it isn't drawn. */
  function nodeOf(element: Element, parentStyle: CSSStyleDeclaration | undefined): OutlineNode | undefined {
    if (SKIPPED.has(element.tagName.toUpperCase())) return undefined
    const style = getComputedStyle(element)
    const box = element.getBoundingClientRect()
    if (!drawn(box, style)) return undefined
    const tag = element.tagName.toLowerCase()
    const size = `${Math.round(box.width)}x${Math.round(box.height)}`
    if (PICTURES.has(element.tagName.toUpperCase())) return pictureOf(tag, size, style)
    const text = ownText(element)
    const children = [...element.children].map((child) => nodeOf(child, style)).filter((child) => child !== undefined)
    const look = boxOf(style)
    const styles = [...(text ? typeOf(style, parentStyle) : []), ...look]
    return { tag, size: look.length ? size : '', text: cut(text, 50), styles, children }
  }

  /** Without the wrappers that say nothing: one with no text or style of its own stands for its only child. */
  function withoutWrappers(node: OutlineNode): OutlineNode {
    const children = node.children.map(withoutWrappers)
    if (!node.text && !node.styles.length && children.length === 1) return children[0]
    return { ...node, children }
  }

  /** What a node is, apart from its words and exact size: two story cards have the same shape. */
  const shapeOf = (node: OutlineNode): string => `${node.tag}{${node.styles.join(';')}}(${node.children.map(shapeOf).join('')})`

  const seen = new Map<string, number>()
  let length = 0
  function write(node: OutlineNode): string {
    if (length > max) return ''
    const shape = shapeOf(node)
    const times = seen.get(shape) ?? 0
    seen.set(shape, times + 1)
    const open = `<${node.tag}${node.size ? ` ${node.size}` : ''}${node.styles.length ? ` style="${node.styles.join(';')}"` : ''}>`
    // Seen twice already, and big enough to be a thing of its own: named, not written out again.
    if (times >= 2 && shape.length > 120) return times === 2 ? `<${node.tag}: more like the last two>` : ''
    const written = `${open}${node.text ?? ''}${node.children.map(write).join('')}</${node.tag}>`
    length += open.length + (node.text?.length ?? 0)
    return written
  }

  const root = document.querySelector('main') ?? document.body
  const top = nodeOf(root, undefined)
  return top ? write(withoutWrappers(top)).slice(0, max) : ''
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
