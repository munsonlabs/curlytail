import type { ReadPage } from '../markdown/readSite.ts'
import type { Site } from '../src/types/site.ts'

/** Where a page's HTML is: `/core/api/main` is `core/api/main.html`, which Pages serves at its address. */
export const pageFile = (path: string) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`)

/** What the site says it is, to search engines and agents. */
export const DESCRIPTION = 'Widgets as JSON, the studio that edits them, and the server that publishes them.'

// A component line in a page's Markdown (`::note`, `::`, `:landing-hero`): a reader of the Markdown alone skips it.
const COMPONENT_LINE = /^:{1,}[a-z-]*(\{.*\})?\s*$/

/** A page's Markdown as it's served raw (`/raw/<page>.md`): its front matter, title and description, links made whole. */
export function rawMarkdown({ page, markdown }: ReadPage, siteUrl: string): string {
  const body = markdown
    .split('\n')
    .filter((line) => !COMPONENT_LINE.test(line))
    .join('\n')
    .replace(/\]\(\//g, `](${siteUrl}/`)
    .trim()
  const frontMatter = `---\ntitle: ${JSON.stringify(page.title)}\ndescription: ${JSON.stringify(page.description)}\ncanonical_url: ${JSON.stringify(`${siteUrl}${page.path}`)}\n---\n`
  return `${frontMatter}# ${page.title}\n\n> ${page.description}\n\n${body}\n`
}

const rawUrl = (siteUrl: string, path: string) => `${siteUrl}/raw${path === '/' ? '/index' : path}.md`

/** Every file the site serves beside its pages, by its path in the build: the sitemaps, llms.txt and each page raw. */
export function siteFiles(site: Site, pages: ReadPage[], siteUrl: string): Record<string, string> {
  const listed = pages.filter(({ page }) => page.path !== '/')
  const raw = Object.fromEntries(pages.map((read) => [`raw${read.page.path === '/' ? '/index' : read.page.path}.md`, rawMarkdown(read, siteUrl)]))
  const byTab = site.tabs.map((tab) => ({ tab, pages: listed.filter(({ page }) => page.tab === tab.path) }))

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${site.pages.map((page) => `  <url><loc>${siteUrl}${page.path === '/' ? '/' : page.path}</loc></url>`).join('\n')}
</urlset>
`
  const sitemapMarkdown = `# Curlytail Sitemap

> Markdown index of every page on ${new URL(siteUrl).host}. Links point at the raw markdown.

${byTab.map(({ tab, pages: inTab }) => `## ${tab.title}\n\n${inTab.map(({ page }) => `- [${page.title}](${rawUrl(siteUrl, page.path)})`).join('\n')}`).join('\n\n')}
`
  const llms = `# Curlytail

> ${DESCRIPTION}

## Documentation Sets

- [Curlytail](${siteUrl}/llms-full.txt): ${DESCRIPTION}

## Docs

Every page below is available as raw markdown.

${listed.map(({ page }) => `- [${page.title}](${rawUrl(siteUrl, page.path)}): ${page.description}`).join('\n')}
`
  const llmsFull = listed.map((read) => rawMarkdown(read, siteUrl).replace(/^---[\s\S]*?---\n/, '')).join('\n')
  const robots = `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`

  return { ...raw, 'sitemap.xml': sitemap, 'sitemap.md': sitemapMarkdown, 'llms.txt': llms, 'llms-full.txt': llmsFull, 'robots.txt': robots }
}
