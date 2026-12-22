import { parse } from 'yaml'

/** What a page says about itself above its Markdown. */
export interface FrontMatter {
  title?: string
  description?: string
  navigation?: { icon?: string; title?: string }
  seo?: { title?: string; description?: string }
}

const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n?/

/** A page's front matter, read as YAML, and its Markdown after it. */
export function splitFrontMatter(text: string): { data: FrontMatter; body: string } {
  const found = text.match(FRONT_MATTER)
  if (!found) return { data: {}, body: text }
  return { data: parse(found[1]) ?? {}, body: text.slice(found[0].length) }
}
