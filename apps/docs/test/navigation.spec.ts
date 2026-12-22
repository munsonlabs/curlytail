import { describe, expect, it } from 'vite-plus/test'
import { aroundOf, editLinkFor, firstPageOf, pageAt, searchIndex, tabsFor, treeFor } from '../src/navigation'
import type { Site, SitePage } from '../src/types/site'

const page = (path: string, title: string, tab?: string, group?: string): SitePage => ({
  path,
  file: `content${path}.md`,
  title,
  description: `About ${title}.`,
  tab,
  group,
  headings: [{ id: 'setup', text: 'Setup', depth: 2 }],
})

const SITE: Site = {
  pages: [
    page('/', ''),
    page('/guide/start/introduction', 'Introduction', '/guide', 'Start'),
    page('/guide/start/installing', 'Installing', '/guide', 'Start'),
    page('/guide/recipes', 'Recipes', '/guide'),
    page('/core/start/introduction', 'Core', '/core', 'Start'),
  ],
  tabs: [
    { path: '/guide', title: 'Guide', firstPage: '/guide/start/introduction' },
    { path: '/core', title: 'Core', firstPage: '/core/start/introduction' },
  ],
  groups: [
    { tab: '/guide', title: 'Start', pages: ['/guide/start/introduction', '/guide/start/installing'] },
    { tab: '/guide', pages: ['/guide/recipes'] },
    { tab: '/core', title: 'Start', pages: ['/core/start/introduction'] },
  ],
}

describe('the site’s navigation', () => {
  it('finds a page by its address, a slash at its end or not', () => {
    expect(pageAt(SITE, '/guide/recipes/')?.title).toBe('Recipes')
    expect(pageAt(SITE, '/')?.path).toBe('/')
    expect(pageAt(SITE, '/nowhere')).toBeUndefined()
  })

  it('marks the tab a page is under, each going to its first page', () => {
    const tabs = tabsFor(SITE, pageAt(SITE, '/guide/recipes'))
    expect(tabs.map(({ label, to, current }) => [label, to, current])).toEqual([
      ['Guide', '/guide/start/introduction', true],
      ['Core', '/core/start/introduction', false],
    ])
  })

  it('gives a page its tab’s tree alone, and the home page none', () => {
    const tree = treeFor(SITE, pageAt(SITE, '/guide/recipes'))
    expect(tree.map((group) => [group.title, group.pages.map(({ title }) => title)])).toEqual([
      ['Start', ['Introduction', 'Installing']],
      [undefined, ['Recipes']],
    ])
    expect(treeFor(SITE, pageAt(SITE, '/'))).toEqual([])
  })

  it('edits a docs page’s Markdown on GitHub, on main, and offers no edit for the home page', () => {
    expect(editLinkFor(pageAt(SITE, '/guide/recipes'))).toBe('https://github.com/munsonlabs/curlytail/edit/main/apps/docs/content/guide/recipes.md')
    expect(editLinkFor(pageAt(SITE, '/'))).toBeUndefined()
    expect(editLinkFor(undefined)).toBeUndefined()
  })

  it('links a tab to its first page', () => {
    expect(firstPageOf(SITE, '/core')).toBe('/core/start/introduction')
  })

  it('goes from a page to the one before and after it, across tabs, never to the home page', () => {
    const first = aroundOf(SITE, pageAt(SITE, '/guide/start/introduction')!)
    expect([first.previous, first.next?.title]).toEqual([undefined, 'Installing'])
    expect(aroundOf(SITE, pageAt(SITE, '/guide/recipes')!).next?.title).toBe('Core')
  })

  it('lets search find every page and each of its headings, by tab', () => {
    const found = searchIndex(SITE)
    expect(found).toContainEqual({ title: 'Recipes', to: '/guide/recipes', section: 'Guide', description: 'About Recipes.', icon: undefined })
    expect(found).toContainEqual({ title: 'Setup', to: '/guide/recipes#setup', section: 'Guide', page: 'Recipes' })
    expect(found.some(({ to }) => to === '/')).toBe(false)
  })
})
