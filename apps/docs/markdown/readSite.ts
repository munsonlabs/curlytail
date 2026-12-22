import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { parse } from 'yaml'
import type { Site, SiteGroup, SitePage, SiteTab } from '../src/types/site.ts'
import { splitFrontMatter } from './frontMatter.ts'
import { renderPage, type RenderedPage } from './renderPage.ts'

/** A page read and drawn: where it is in the site, and its Markdown made into a template. */
export interface ReadPage {
  page: SitePage
  rendered: RenderedPage
  markdown: string
}

// The number in front of a name orders it, and is left out of the address: `02.core` is `core`.
const withoutOrder = (name: string) => name.replace(/^\d+\./, '')
// A page's front matter names an icon `i-lucide:braces`; pegboard draws `i-lucide-braces`.
const iconName = (icon?: string) => icon?.replace(':', '-')

function entriesOf(folder: string) {
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith('.'))
    .sort((one, other) => one.name.localeCompare(other.name))
}

function navigationOf(folder: string): { title?: string; icon?: string } {
  const file = join(folder, '.navigation.yml')
  if (!existsSync(file)) return {}
  const { title, navigation } = parse(readFileSync(file, 'utf8')) ?? {}
  return { title, icon: iconName(navigation?.icon) }
}

/**
 * Every page in `content/`, in order, with the tabs and the tree they make: a top folder is a tab, a folder in it a
 * group of its tree, and a page at a tab's top is in the tree on its own. `root` is the site's folder.
 */
export async function readSite(root: string): Promise<{ site: Site; pages: ReadPage[] }> {
  const content = join(root, 'content')
  const read: ReadPage[] = []
  const tabs: SiteTab[] = []
  const groups: SiteGroup[] = []

  async function readPage(file: string, path: string, tab?: string, group?: string) {
    const { data, body } = splitFrontMatter(readFileSync(file, 'utf8'))
    const rendered = await renderPage(body)
    const page: SitePage = {
      path,
      file: relative(root, file),
      title: data.title ?? data.seo?.title ?? '',
      description: data.description ?? data.seo?.description ?? '',
      icon: iconName(data.navigation?.icon),
      tab,
      group,
      headings: rendered.headings,
    }
    read.push({ page, rendered, markdown: body })
    return page
  }

  await readPage(join(content, 'index.md'), '/')
  for (const top of entriesOf(content).filter((entry) => entry.isDirectory())) {
    const tab = `/${withoutOrder(top.name)}`
    const tabFolder = join(content, top.name)
    const firstPage = read.length
    let loose: SiteGroup | undefined
    for (const entry of entriesOf(tabFolder)) {
      const name = withoutOrder(entry.name)
      if (entry.isDirectory()) {
        loose = undefined
        const { title, icon } = navigationOf(join(tabFolder, entry.name))
        const group: SiteGroup = { tab, title, icon, pages: [] }
        groups.push(group)
        for (const file of entriesOf(join(tabFolder, entry.name)).filter((each) => each.name.endsWith('.md'))) {
          const page = await readPage(
            join(tabFolder, entry.name, file.name),
            `${tab}/${name}/${withoutOrder(file.name).replace(/\.md$/, '')}`,
            tab,
            title,
          )
          group.pages.push(page.path)
        }
      } else if (entry.name.endsWith('.md')) {
        if (!loose) groups.push((loose = { tab, pages: [] }))
        const page = await readPage(join(tabFolder, entry.name), `${tab}/${name.replace(/\.md$/, '')}`, tab)
        loose.pages.push(page.path)
      }
    }
    const { title = withoutOrder(top.name), icon } = navigationOf(tabFolder)
    tabs.push({ path: tab, title, icon, firstPage: read[firstPage].page.path })
  }
  return { site: { pages: read.map(({ page }) => page), tabs, groups }, pages: read }
}
