import { Marked, type Token, type TokensList } from 'marked'
import type { CodeLanguage } from './highlight'

/** A piece of a guide, drawn in turn: words as HTML, a block of code with its copy button, or an example drawn live. */
export type MarkdownBlock =
  | { kind: 'html'; html: string }
  | { kind: 'code'; code: string; lang: CodeLanguage; title?: string }
  | { kind: 'example'; file: string; wide: boolean; tall: boolean }

const LANGUAGES: Record<string, CodeLanguage> = {
  vue: 'vue',
  html: 'vue-html',
  ts: 'ts',
  typescript: 'ts',
  js: 'ts',
  javascript: 'ts',
  css: 'css',
  bash: 'shellscript',
  sh: 'shellscript',
  shell: 'shellscript',
}

// An example drawn live where a guide says `<!-- example: Toolbar.vue -->`; `wide` for one as wide as the page (a form
// with its labels beside its fields), `tall` for one that fills a tall frame as wide (a dashboard, an editor).
const EXAMPLE = /^<!--\s*example:\s*(\S+\.vue)((?:\s+(?:wide|tall))*)\s*-->\s*$/

const escapeAttribute = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')

/**
 * A guide's markdown as the blocks a page draws: its first heading left out (the page has its own title), its links
 * sent where `linkTo` says (or left as words where it says nowhere), and a table in a box that scrolls sideways.
 */
export function markdownBlocks(markdown: string, linkTo: (href: string) => string | undefined): MarkdownBlock[] {
  const marked = new Marked({
    renderer: {
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens)
        const to = linkTo(href)
        if (!to) return text
        const external = /^https?:\/\//.test(to) ? ' target="_blank" rel="noreferrer"' : ''
        return `<a href="${escapeAttribute(to)}"${external}>${text}</a>`
      },
    },
  })
  const tokens = marked.lexer(markdown)
  const body = tokens[0]?.type === 'heading' && tokens[0].depth === 1 ? tokens.slice(1) : [...tokens]

  const blocks: MarkdownBlock[] = []
  let words: Token[] = []
  const endWords = () => {
    if (!words.length) return
    const html = marked.parser(Object.assign(words, { links: tokens.links }) as TokensList)
    words = []
    if (!html.trim()) return
    blocks.push({
      kind: 'html',
      html: html.replaceAll('<table>', '<div class="markdown-table" tabindex="0"><table>').replaceAll('</table>', '</table></div>'),
    })
  }
  for (const token of body) {
    const example = token.type === 'html' ? token.raw.trim().match(EXAMPLE) : null
    if (example) {
      endWords()
      const options = example[2].split(/\s+/)
      blocks.push({ kind: 'example', file: example[1], wide: options.includes('wide') || options.includes('tall'), tall: options.includes('tall') })
    } else if (token.type === 'code') {
      endWords()
      const [lang = '', ...title] = (token.lang ?? '').split(/\s+/)
      blocks.push({ kind: 'code', code: token.text, lang: LANGUAGES[lang] ?? 'ts', title: title.join(' ') || undefined })
    } else words.push(token)
  }
  endWords()
  return blocks
}
