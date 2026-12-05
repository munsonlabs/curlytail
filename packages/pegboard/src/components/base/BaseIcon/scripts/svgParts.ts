export interface SvgParts {
  attributes: Record<string, string>
  body: string
}

const SVG = /<svg\b([^>]*)>([\s\S]*)<\/svg>/i
const ATTRIBUTE = /([^\s=/]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g

/**
 * An SVG's markup (an icon a library resolved) as its root's attributes and what's inside it, so a part draws it as an
 * `<svg>` of its own; nothing if it isn't an SVG. Its namespaces are left out: a DOM element has its own.
 */
export function svgParts(markup: string): SvgParts | undefined {
  const svg = SVG.exec(markup)
  if (!svg) return undefined
  const attributes = [...svg[1].matchAll(ATTRIBUTE)]
    .map(([, name, doubleQuoted, singleQuoted]) => [name, doubleQuoted ?? singleQuoted] as const)
    .filter(([name]) => !name.startsWith('xmlns'))
  return { attributes: Object.fromEntries(attributes), body: svg[2] }
}
