import type { CssSummary, Tally } from '../types'

/** Each value `pattern` finds in some CSS, with how often, the most used first: no more than `limit` of them. */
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
