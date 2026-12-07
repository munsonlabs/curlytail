import type { FontEnding, FontFaceFile } from '../types'

/**
 * The fonts a site's CSS brings with it: each `@font-face` as `{ family, weight, style, url, ending }`, the file a
 * browser would pick for it. Plain functions; fetching a file is `publicBytes` (`public/fetch.ts`).
 */

/** The font files worth taking, best first, each with how a `format()` names it. */
const KINDS: { ending: FontEnding; format: string }[] = [
  { ending: 'woff2', format: 'woff2' },
  { ending: 'woff', format: 'woff' },
  { ending: 'ttf', format: 'truetype' },
  { ending: 'otf', format: 'opentype' },
]

const unquoted = (value: string) => value.trim().replace(/^["']|["']$/g, '')

function descriptor(block: string, name: string): string | undefined {
  return block.match(new RegExp(`(?:^|[;{\\s])${name}\\s*:\\s*([^;}]+)`, 'i'))?.[1].trim()
}

/** `bold` as 700, `normal` (or nothing) as 400, a variable font's two weights kept as they are. */
function weightOf(value = ''): string {
  const named: Record<string, string> = { normal: '400', bold: '700' }
  const weights = value.split(/\s+/).map((each) => named[each.toLowerCase()] ?? each)
  return weights.every((each) => /^\d{1,3}$/.test(each)) && weights.length <= 2 && value ? weights.join(' ') : '400'
}

/** `oblique 10deg` as `oblique`; anything else that isn't italic is normal. */
function styleOf(value = ''): FontFaceFile['style'] {
  const named = /^(italic|oblique)\b/i.exec(value)?.[1].toLowerCase()
  return named === 'italic' || named === 'oblique' ? named : 'normal'
}

/** One `url()` of a `src`, as `{ url, ending }`: its kind from its `format()`, else from how its address ends. */
function sourceOf(part: string, base: string | URL): Pick<FontFaceFile, 'url' | 'ending'> | undefined {
  const href = part.match(/url\(\s*(["']?)([^"')]+)\1\s*\)/i)?.[2]
  if (!href || href.startsWith('data:')) return undefined
  const format = part.match(/format\(\s*["']?([\w-]+)/i)?.[1].toLowerCase()
  const kind = format ? KINDS.find((each) => each.format === format) : KINDS.find((each) => new RegExp(`\\.${each.ending}(?:[?#]|$)`, 'i').test(href))
  try {
    return kind && { url: new URL(href, base).href, ending: kind.ending }
  } catch {
    return undefined
  }
}

/** The best of a `src`'s files: woff2 before woff, before the rest. Nothing, when it has none a library keeps. */
function bestSource(src: string, base: string | URL) {
  const sources = src.split(/,(?![^(]*\))/).map((part) => sourceOf(part, base))
  return KINDS.map((kind) => sources.find((source) => source?.ending === kind.ending)).find(Boolean)
}

/** Whether a `unicode-range` has the Latin alphabet in it: none at all has everything. */
export function hasLatin(range: string | undefined): boolean {
  if (!range) return true
  return range.split(',').some((part) => {
    const [from, to = from] = part.trim().replace(/^u\+/i, '').split('-')
    const low = Number.parseInt(from.replace(/\?/g, '0'), 16)
    const high = Number.parseInt(to.replace(/\?/g, 'f'), 16)
    return low <= 0x41 && high >= 0x7a
  })
}

/**
 * The `@font-face`s of some CSS, each with the file to take for it, its address made whole against `base` (where the
 * CSS came from). A face cut into alphabets (`unicode-range`) is here once, as its Latin part.
 */
export function fontFaces(css: string, base: string | URL): FontFaceFile[] {
  const faces = new Map<string, FontFaceFile>()
  for (const [, block] of css.matchAll(/@font-face\s*\{([^}]*)\}/gi)) {
    const family = descriptor(block, 'font-family')
    const source = bestSource(descriptor(block, 'src') ?? '', base)
    if (!family || !source || !hasLatin(descriptor(block, 'unicode-range'))) continue
    const face = {
      family: unquoted(family),
      weight: weightOf(descriptor(block, 'font-weight')),
      style: styleOf(descriptor(block, 'font-style')),
      ...source,
    }
    const key = `${face.family.toLowerCase()}|${face.weight}|${face.style}`
    if (!faces.has(key)) faces.set(key, face)
  }
  return [...faces.values()]
}

/** The first family a `font-family` stack names, without its quotes: `"Inter", sans-serif` is `Inter`. */
export const firstFamily = (stack: string = ''): string => unquoted(String(stack).split(',')[0])
