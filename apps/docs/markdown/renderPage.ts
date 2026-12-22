import { Marked } from 'marked'
import type { DocsHeading } from '@curlytail/pegboard'
import { blocksOf, type Block } from './blocks.ts'
import { headingIds } from './headingIds.ts'
import { highlight } from './highlight.ts'

/** A block of code on a page, as pegboard's `ProseCode` takes it. */
export interface CodeBlock {
  code: string
  html: string
  language?: string
  filename?: string
}

/** A page's Markdown made into what a Vue template draws, and what the page needs beside it. */
export interface RenderedPage {
  /** HTML with the components it names as tags (`<ProseCallout kind="note">`), for a Vue template. */
  template: string
  headings: DocsHeading[]
  code: CodeBlock[]
  /** The site's own components it names (`LandingHero`), each a file in `src/markdown/`. */
  siteComponents: string[]
}

// The kinds of callout a page can name, and the kind pegboard draws each as.
const CALLOUTS: Record<string, string> = { note: 'note', tip: 'tip', warning: 'warning', caution: 'warning', danger: 'danger', callout: 'note' }
const PEGBOARD_PARTS: Record<string, string> = { steps: 'ProseSteps' }
// What a callout's attributes say that pegboard's callout takes.
const CALLOUT_ATTRIBUTES = ['icon', 'title', 'to']

// The headings "On this page" lists: `##` to `####`.
const LISTED = [2, 3, 4]

const pascalCase = (name: string) => name.replace(/(^|-)(\w)/g, (_, __, letter: string) => letter.toUpperCase())
const escapeAttribute = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&')

/** `ts [src/kit.ts]` as its language and the file it names. */
function fenceInfo(info = ''): { language?: string; filename?: string } {
  const [, language, filename] = info.match(/^(\S*)\s*(?:\[(.+)\])?/) ?? []
  return { language: language || undefined, filename: filename || undefined }
}

/**
 * A page's Markdown as HTML for a Vue template: each heading an anchor to itself, each block of code pegboard's
 * `ProseCode` (highlighted as the site's built), each callout `ProseCallout`, steps `ProseSteps`, and any other component
 * named (`:landing-hero`) the site's own.
 */
export async function renderPage(markdown: string): Promise<RenderedPage> {
  const headings: DocsHeading[] = []
  const code: Omit<CodeBlock, 'html'>[] = []
  const siteComponents = new Set<string>()
  const idOf = headingIds()

  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const words = this.parser.parseInline(tokens)
        const text = plainText(words)
        const id = idOf(text)
        if (LISTED.includes(depth)) headings.push({ id, text, depth })
        return `<h${depth} id="${id}"><a href="#${id}">${words}</a></h${depth}>\n`
      },
      code({ text, lang }) {
        code.push({ code: text, ...fenceInfo(lang) })
        return `<ProseCode v-bind="code[${code.length - 1}]" />\n`
      },
    },
  })

  function render(blocks: Block[]): string {
    return blocks
      .map((block) => {
        if (block.kind === 'markdown') return marked.parse(block.text, { async: false })
        const inside = render(block.children)
        if (CALLOUTS[block.name]) {
          const attributes = CALLOUT_ATTRIBUTES.filter((name) => block.attributes[name]).map(
            (name) => ` ${name}="${escapeAttribute(block.attributes[name])}"`,
          )
          return `<ProseCallout kind="${CALLOUTS[block.name]}"${attributes.join('')}>\n${inside}</ProseCallout>\n`
        }
        if (PEGBOARD_PARTS[block.name]) return `<${PEGBOARD_PARTS[block.name]}>\n${inside}</${PEGBOARD_PARTS[block.name]}>\n`
        const name = pascalCase(block.name)
        siteComponents.add(name)
        return inside ? `<${name}>\n${inside}</${name}>\n` : `<${name} />\n`
      })
      .join('')
  }

  // `{{` in the words would be read as Vue's own: written as entities, it's drawn as it is.
  const template = render(blocksOf(markdown)).replaceAll('{{', '&#123;&#123;')
  const highlighted = await Promise.all(code.map(async (block) => ({ ...block, html: await highlight(block.code, block.language ?? '') })))
  return { template, headings, code: highlighted, siteComponents: [...siteComponents] }
}
