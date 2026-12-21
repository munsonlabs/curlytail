#!/usr/bin/env node
// READMEs and docs pages read in short parts, and link to docs pages that exist. `node buildtools/checks/readmes.ts [folder or file…]`
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { report } from '../script.ts'

const LONGEST_CELL = 120
const LONGEST_PARAGRAPH = 4 * 120

const DOCS_CONTENT = 'apps/docs/content/'
const DOCS_SITE = 'https://curlytail-docs.pages.dev'

const FENCE = /^\s*(?:```|~~~)/
const SEPARATOR_ROW = /^\s*\|[\s:|-]+\|\s*$/
// A line that starts something other than prose: a heading, a list item, a table row, HTML or a docs component.
const NOT_PROSE = /^(?:#|[-*+] |\d+[.)] |\||<|::|!\[)/
const DOCS_LINK = new RegExp(`${DOCS_SITE.replaceAll('.', '\\.')}(/[^)\\s>\`#]*)?`, 'g')

// What a reader sees: a link or a picture is its text, not its address.
function readableText(markdown: string): string {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .trim()
}

function cellsOf(row: string): string[] {
  return row
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map(readableText)
}

function pathspecsFor(path: string): string[] {
  if (path.endsWith('.md')) return [path]
  return [`${path}/**README.md`, `${path}/**.md`]
}

const isChecked = (file: string) => basename(file) === 'README.md' || file.startsWith(DOCS_CONTENT)

function markdownFiles(paths: string[]): string[] {
  const files = execFileSync('git', ['ls-files', '--', ...paths.flatMap(pathspecsFor)], { encoding: 'utf8' })
  return files.split('\n').filter((file) => file && isChecked(file) && existsSync(file))
}

// A page's address on the docs site: its file's path with the numbers that order it taken off.
function docsPagePath(file: string): string {
  const path = file
    .slice(DOCS_CONTENT.length)
    .replace(/\.md$/, '')
    .split('/')
    .map((part) => part.replace(/^\d+\./, ''))
    .join('/')
  return path === 'index' ? '/' : `/${path}`
}

function docsPages(): Set<string> {
  const files = execFileSync('git', ['ls-files', '--', `${DOCS_CONTENT}**.md`], { encoding: 'utf8' })
  return new Set(files.split('\n').filter(Boolean).map(docsPagePath))
}

// The lines a reader reads as prose, by number, with code and front matter blanked.
function proseLines(text: string): string[] {
  let inCode = false
  let inFrontMatter = text.startsWith('---\n')
  return text.split('\n').map((line, index) => {
    if (inFrontMatter) {
      if (index > 0 && line === '---') inFrontMatter = false
      return ''
    }
    if (FENCE.test(line)) {
      inCode = !inCode
      return ''
    }
    return inCode ? '' : line
  })
}

function longCells(file: string, lines: string[]): string[] {
  return lines.flatMap((line, index) => {
    if (!line.trimStart().startsWith('|') || SEPARATOR_ROW.test(line)) return []
    const longest = Math.max(...cellsOf(line).map((cell) => [...cell].length))
    return longest > LONGEST_CELL ? [`${file}:${index + 1}: a cell of ${longest} characters`] : []
  })
}

function longParagraphs(file: string, lines: string[]): string[] {
  const problems: string[] = []
  let paragraph: string[] = []
  let start = 0
  const end = () => {
    const length = [...readableText(paragraph.join(' '))].length
    if (length > LONGEST_PARAGRAPH) problems.push(`${file}:${start + 1}: a paragraph of ${length} characters`)
    paragraph = []
  }
  lines.forEach((line, index) => {
    const quoted = line.replace(/^>\s?/, '')
    const isProse = quoted.trim() !== '' && !/^\s/.test(quoted) && !NOT_PROSE.test(quoted) && !/^\[!\w+\]$/.test(quoted)
    if (!isProse) return paragraph.length > 0 && end()
    if (paragraph.length === 0) start = index
    paragraph.push(quoted)
  })
  if (paragraph.length > 0) end()
  return problems
}

// Only where the docs' pages are: on the `docs` branch, not on main.
function brokenDocsLinks(file: string, lines: string[], pages: Set<string> | undefined): string[] {
  if (!pages) return []
  return lines.flatMap((line, index) =>
    [...line.matchAll(DOCS_LINK)].flatMap(([, path]) => {
      const page = (path ?? '/').replace(/(.)\/$/, '$1')
      return pages.has(page) ? [] : [`${file}:${index + 1}: no docs page at ${page}`]
    }),
  )
}

function problemsIn(file: string, pages: Set<string> | undefined): string[] {
  const lines = proseLines(readFileSync(file, 'utf8'))
  return [...longCells(file, lines), ...longParagraphs(file, lines), ...brokenDocsLinks(file, lines, pages)]
}

const paths = process.argv.slice(2)
const pages = existsSync(DOCS_CONTENT) ? docsPages() : undefined

report(
  markdownFiles(paths.length > 0 ? paths : ['.']).flatMap((file) => problemsIn(file, pages)),
  {
    failed: `A README or docs page is hard to skim, or links to a docs page that isn't there: a cell of ${LONGEST_CELL} characters at most, a paragraph of ${LONGEST_PARAGRAPH} (or a list, a table or a heading), and a link to a page in ${DOCS_CONTENT}`,
    passed: `Every README and docs page has cells within ${LONGEST_CELL} characters and paragraphs within ${LONGEST_PARAGRAPH}${pages ? ', and links to docs pages that exist' : ''}.`,
  },
)
