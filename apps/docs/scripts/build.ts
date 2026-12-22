// The site as static files in dist/: a page of HTML for every address, readable before any script runs, and its files.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'vite-plus'
import { readSite } from '../markdown/readSite.ts'
import type { SitePage } from '../src/types/site.ts'
import { pageFile, siteFiles } from './siteFiles.ts'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(ROOT, 'dist')
// The page's renderer, built for Node, which the pages are drawn with and which is never deployed.
const SERVER = join(ROOT, 'node_modules/.cache/docs-server')
// Where the site is: a deploy names its own, the live site's otherwise.
const SITE_URL = (process.env.DOCS_SITE_URL || 'https://curlytail-docs.pages.dev').replace(/\/$/, '')

const escapeHtml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

/** What a page says about itself in its `<head>`: its title, its description, and the same for a link to it shared. */
function headOf(page: SitePage | undefined, title: string): string {
  if (!page) return `<title>${escapeHtml(title)}</title>`
  const url = `${SITE_URL}${page.path}`
  const description = escapeHtml(page.description)
  return [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${description}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:site_name" content="Curlytail">`,
    `<meta property="og:type" content="${page.path === '/' ? 'website' : 'article'}">`,
    `<meta property="og:title" content="${escapeHtml(page.title)}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta name="twitter:card" content="summary">`,
  ].join('\n    ')
}

function write(file: string, text: string) {
  mkdirSync(dirname(join(DIST, file)), { recursive: true })
  writeFileSync(join(DIST, file), text)
}

await build({ root: ROOT })
await build({ root: ROOT, build: { ssr: true, outDir: SERVER, emptyOutDir: true, rollupOptions: { input: join(ROOT, 'src/server.ts') } } })

const { htmlAt, titleOf } = await import(pathToFileURL(join(SERVER, 'server.js')).href)
const { site, pages } = await readSite(ROOT)
const template = readFileSync(join(DIST, 'index.html'), 'utf8')
// Each as a function, so a `$` in a page is never read as a replacement pattern.
const pageHtml = (html: string, head: string) => template.replace('<!--head-->', () => head).replace('<!--app-->', () => html)

for (const page of site.pages) write(pageFile(page.path), pageHtml(await htmlAt(page.path), headOf(page, titleOf(page))))
write('404.html', pageHtml(await htmlAt('/404'), headOf(undefined, 'No page here - Curlytail')))
for (const [file, text] of Object.entries(siteFiles(site, pages, SITE_URL))) write(file, text)
rmSync(SERVER, { recursive: true })

console.log(`✓ ${site.pages.length} pages and the 404 page as HTML in dist/, with their sitemaps, llms.txt and raw Markdown`)
