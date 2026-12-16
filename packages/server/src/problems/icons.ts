import { isObject } from './values'

const MOST_ICONS = 500
const MOST_SVG_LENGTH = 50_000

// A set's name (`lucide`), or an address with {name} in it.
const ICON_BASE = /^(?:[a-z0-9][a-z0-9_-]*|https?:\/\/\S*\{name\}\S*)$/i

function mapProblem(map: unknown): string | undefined {
  if (!isObject(map)) return 'An icon set’s map is names to names.'
  const pairs = Object.entries(map)
  if (pairs.length > MOST_ICONS) return `An icon set maps at most ${MOST_ICONS} names.`
  if (pairs.some(([, theirs]) => typeof theirs !== 'string' || !theirs || theirs.length > 100)) return 'An icon set’s map is names to names.'
}

function customProblem(custom: unknown): string | undefined {
  if (!isObject(custom)) return 'An icon set’s own icons are SVGs by name.'
  const icons = Object.entries(custom)
  if (icons.length > MOST_ICONS) return `An icon set has at most ${MOST_ICONS} icons of its own.`
  for (const [name, svg] of icons) {
    if (typeof svg !== 'string' || !/^\s*<svg[\s>]/i.test(svg)) return `"${name}" isn’t an SVG.`
    if (svg.length > MOST_SVG_LENGTH) return `"${name}" is over ${MOST_SVG_LENGTH / 1000} KB.`
  }
}

// Its SVGs are kept as they're sent, and cleaned where they're drawn, where there's a DOM.
export function iconSetProblem(icons: unknown): string | undefined {
  if (!isObject(icons)) return 'Send { icons: { base, custom, map } }.'
  const { base, map, custom } = icons
  if (base !== undefined && (typeof base !== 'string' || base.length > 500 || !ICON_BASE.test(base)))
    return 'An icon set’s base is a set’s name, or an address with {name} in it.'
  return (map === undefined ? undefined : mapProblem(map)) ?? (custom === undefined ? undefined : customProblem(custom))
}
