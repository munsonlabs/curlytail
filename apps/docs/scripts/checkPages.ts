// Every link in the built site goes somewhere: each to a page of it is one it has, and each to an anchor finds it.
import { existsSync, globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pageFile } from './siteFiles.ts'

const DIST = fileURLToPath(new URL('../dist', import.meta.url))

// What a page links to, by its `href`, and its anchors, by their `id`: read from the HTML as it's served.
const HREF = /<a\b[^>]*\shref="([^"]*)"/g
const ID = /\sid="([^"]*)"/g

/** The built file an address on the site answers with, as Pages finds it: a page's, a file as it's named, or a folder's index. */
function fileFor(path: string): string | undefined {
  const decoded = decodeURIComponent(path).replace(/\/$/, '') || '/'
  const candidates = decoded === '/' ? [pageFile(decoded)] : [pageFile(decoded), decoded.slice(1), `${decoded.slice(1)}/index.html`]
  return candidates.find((candidate) => existsSync(join(DIST, candidate)))
}

const idsIn = (html: string) => new Set([...html.matchAll(ID)].map(([, id]) => id))
const unescape = (href: string) => href.replaceAll('&amp;', '&')

const pages = globSync('**/*.html', { cwd: DIST }).filter((file) => file !== '404.html')
const problems: string[] = []
let links = 0
for (const file of pages) {
  const html = readFileSync(join(DIST, file), 'utf8')
  for (const [, raw] of html.matchAll(HREF)) {
    const href = unescape(raw)
    if (!href.startsWith('/') && !href.startsWith('#')) continue
    links++
    const [path, anchor] = href.split('#')
    const target = path ? fileFor(path) : file
    if (!target) problems.push(`${file}: ${href} is no page of the site`)
    else if (anchor && target.endsWith('.html') && !idsIn(readFileSync(join(DIST, target), 'utf8')).has(decodeURIComponent(anchor)))
      problems.push(`${file}: ${href} has no #${anchor}`)
  }
}

// A redirect goes to a page, or with `:splat` to a folder of pages, which has one at least.
const redirects = readFileSync(join(DIST, '_redirects'), 'utf8').split('\n').filter(Boolean)
for (const line of redirects) {
  const [, to] = line.split(/\s+/)
  const found = to.endsWith('/:splat') ? pages.some((page) => `/${page}`.startsWith(to.replace(':splat', ''))) : fileFor(to)
  if (!found) problems.push(`_redirects: ${line} goes to no page`)
}

if (problems.length) {
  console.error(`✗ Links that go nowhere:\n${problems.map((problem) => `  ${problem}`).join('\n')}`)
  process.exit(1)
}
console.log(`✓ ${links} links on ${pages.length} pages, and ${redirects.length} redirects, each go to a page and an anchor it has.`)
