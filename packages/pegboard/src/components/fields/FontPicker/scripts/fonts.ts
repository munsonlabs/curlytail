/**
 * Fonts as a picker offers them: each `{ name, stack }`, `name` what it's called and `stack` what's set (a family, or
 * a stack of them: `Inter, system-ui, sans-serif`), searched by name.
 */
import type { FontItem, FontGiven } from './FontPicker.types'

const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-serif|ui-sans-serif|ui-monospace|ui-rounded|math|emoji|fangsong)$/i

/**
 * The fonts a picker is given, names or `{ name, stack }`, as items: a name alone is its own stack.
 */
export function fontItems(fonts: FontGiven[]): FontItem[] {
  return fonts.map((font) => {
    if (typeof font === 'string') return { name: font, stack: font }
    if (typeof font?.name !== 'string') throw new Error('[pegboard] FontPicker’s fonts are names, or objects with a name and a stack.')
    return { name: font.name, stack: font.stack ?? font.name }
  })
}

/**
 * The item a value is: the one whose stack, or name, it is.
 */
export const findFont = (items: FontItem[], value: string): FontItem | undefined =>
  items.find((item) => item.stack === value) ?? items.find((item) => item.name === value)

/**
 * The items whose name has `query` in it, ignoring case and accents; all of them for no query.
 */
export function searchFonts(items: FontItem[], query: string): FontItem[] {
  const plain = (text: string) =>
    text
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
  const wanted = plain(query.trim())
  return wanted ? items.filter((item) => plain(item.name).includes(wanted)) : items
}

/**
 * A stack as `font-family` takes it, to draw a font in itself: a family named with anything but letters and hyphens
 * (`Open Sans`, `8bit Wonder`) quoted, unless it already is or is a generic one (`serif`).
 */
export function fontFamily(stack: string): string {
  return stack
    .split(',')
    .map((family) => family.trim())
    .filter(Boolean)
    .map((family) => (/^["']/.test(family) || GENERIC.test(family) || /^[a-z][a-z-]*$/i.test(family) ? family : `"${family.replace(/"/g, '\\"')}"`))
    .join(', ')
}
