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
