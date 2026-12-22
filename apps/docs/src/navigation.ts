import type { DocsLink, DocsSearchItem, DocsTreeGroup, PageTab } from '@curlytail/pegboard'
import type { Site, SitePage } from './types/site'

/** Where the site's code is, for the header's GitHub button and the home page. */
export const SOURCE = 'https://github.com/munsonlabs/curlytail'

/** The packages' organisation on npm, for the footer. */
export const NPM = 'https://www.npmjs.com/org/curlytail'

/** Every commit's preview build of the packages, for the footer. */
export const PREVIEWS = 'https://pkg.pr.new/~/munsonlabs/curlytail'

/** Where a page's Markdown is edited on GitHub: none for the home page, which is in no tab. */
export const editLinkFor = (page?: SitePage) => (page?.tab ? `${SOURCE}/edit/main/apps/docs/${page.file}` : undefined)

/** Where a link to a tab goes, by its address (`/core`): its first page. */
export const firstPageOf = (site: Site, tab: string) => site.tabs.find((each) => each.path === tab)?.firstPage ?? '/'

const linkTo = (page: SitePage): DocsLink => ({ title: page.title, to: page.path, description: page.description, icon: page.icon })

/** The page at `path`, ignoring a slash at its end. */
export function pageAt(site: Site, path: string): SitePage | undefined {
  const wanted = path.length > 1 ? path.replace(/\/$/, '') : path
  return site.pages.find((page) => page.path === wanted)
}

/** The tabs along the top, the one `page` is under marked. */
export function tabsFor(site: Site, page?: SitePage): PageTab[] {
  return site.tabs.map((tab) => ({ id: tab.path, label: tab.title, icon: tab.icon, to: tab.firstPage, current: tab.path === page?.tab }))
}

/** The tree of the tab `page` is under. */
export function treeFor(site: Site, page?: SitePage): DocsTreeGroup[] {
  if (!page?.tab) return []
  return site.groups
    .filter((group) => group.tab === page.tab)
    .map((group) => ({ title: group.title, icon: group.icon, pages: group.pages.map((path) => linkTo(pageAt(site, path)!)) }))
}

/** The pages before and after `page`, in the site's order, the home page left out. */
export function aroundOf(site: Site, page: SitePage): { previous?: DocsLink; next?: DocsLink } {
  const pages = site.pages.filter((each) => each.path !== '/')
  const at = pages.indexOf(page)
  if (at === -1) return {}
  return { previous: pages[at - 1] && linkTo(pages[at - 1]), next: pages[at + 1] && linkTo(pages[at + 1]) }
}

/** What search finds: every page by its title, and every heading of it with the page's title after it. */
export function searchIndex(site: Site): DocsSearchItem[] {
  const tabTitle = (page: SitePage) => site.tabs.find((tab) => tab.path === page.tab)?.title
  return site.pages
    .filter((page) => page.tab)
    .flatMap((page) => [
      { title: page.title, to: page.path, section: tabTitle(page), description: page.description, icon: page.icon },
      ...page.headings.map((heading) => ({ title: heading.text, to: `${page.path}#${heading.id}`, section: tabTitle(page), page: page.title })),
    ])
}
