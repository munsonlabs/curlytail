import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { type App, h, ref, shallowRef } from 'vue'
import { PageTabs, type PageTab } from '@/index'
import { mountInApp } from '../mount'

const TABS: PageTab[] = [
  { label: 'Widgets', icon: 'i-lucide-layout-grid', to: '#widgets', count: 12 },
  { label: 'Theme', icon: 'i-lucide-palette', to: '#theme', current: true },
  { label: 'Releases', icon: 'i-lucide-rocket', to: '#releases' },
]
// vue-router's shape for a section: `/settings` its own first page (a child at the section's path) and `/settings/api`.
function sectionRouter(on: 'settings' | 'api') {
  const section = { path: '/settings' }
  const records = { home: { path: '/' }, settings: { path: '/settings' }, api: { path: '/settings/api' } }
  const routeOf = (name: keyof typeof records) => ({
    href: records[name].path,
    params: {},
    matched: name === 'home' ? [records.home] : [section, records[name]],
  })
  return {
    install(app: App) {
      app.config.globalProperties.$router = {
        resolve: (to: { name: 'home' | 'settings' }) => routeOf(to.name),
        push: () => {},
        currentRoute: shallowRef(routeOf(on)),
      }
    },
  }
}
const SECTIONS: PageTab[] = [
  { label: 'Libraries', to: { name: 'home' } },
  { label: 'Settings', to: { name: 'settings' } },
]

const rounded = ({ left, width }: DOMRect) => [Math.round(left), Math.round(width)]
const highlight = () => rounded(document.querySelector('[data-slot="highlight"]')!.getBoundingClientRect())
const tab = (name: string) => rounded(page.getByRole('link', { name }).element().getBoundingClientRect())
// Measured as it's asked: the open tab's bolder, so the tabs move as another opens.
const underTab = (name: string) => highlight().join() === tab(name).join()

describe('PageTabs', () => {
  it('links each page, the open one marked and its highlight under it, sliding to another as it opens', async () => {
    const tabs = ref(TABS)
    await mountInApp(() => h(PageTabs, { items: tabs.value, label: 'News' }))
    await expect.element(page.getByRole('navigation', { name: 'News' })).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Theme' })).toHaveAttribute('aria-current', 'page')
    await expect.element(page.getByRole('link', { name: 'Widgets 12' })).not.toHaveAttribute('aria-current')
    await expect.poll(() => underTab('Theme')).toBe(true)
    tabs.value = TABS.map((each) => ({ ...each, current: each.label === 'Releases' }))
    await expect.poll(() => underTab('Releases')).toBe(true)
  })

  it('keeps a section’s tab on for a page nested under it, as vue-router’s links do', async () => {
    const { unmount } = await mountInApp(() => h(PageTabs, { items: SECTIONS, label: 'Studio' }), [sectionRouter('api')])
    await expect.element(page.getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page')
    await expect.element(page.getByRole('link', { name: 'Libraries' })).not.toHaveAttribute('aria-current')
    await unmount()
    await mountInApp(() => h(PageTabs, { items: SECTIONS, label: 'Studio' }), [sectionRouter('settings')])
    await expect.element(page.getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page')
  })

  it('folds to its icons, each still named, then to one menu showing the open page', async () => {
    const folded = ref<0 | 1 | 2>(1)
    await mountInApp(() => h(PageTabs, { items: TABS, label: 'News', folded: folded.value }))
    await expect.element(page.getByRole('link', { name: 'Widgets · 12' })).toBeVisible()
    expect(page.getByRole('link', { name: 'Theme' }).element().textContent?.trim()).toBe('')
    folded.value = 2
    await page.getByRole('button', { name: 'Theme' }).click()
    await expect.element(page.getByRole('menuitemcheckbox', { name: 'Theme' })).toHaveAttribute('aria-checked', 'true')
    await expect.element(page.getByRole('menuitemcheckbox', { name: 'Releases' })).toBeVisible()
  })

  it('names its pill, its highlight and each tab to glide by as the page changes', async () => {
    await mountInApp(() =>
      h(PageTabs, { items: TABS.map((each, at) => ({ ...each, id: ['widgets', 'theme', 'releases'][at] })), label: 'News', glide: 'nav' }),
    )
    const named = (element: Element) => getComputedStyle(element).viewTransitionName
    expect(named(page.getByRole('navigation', { name: 'News' }).element())).toBe('nav')
    expect(named(document.querySelector('[data-slot="highlight"]')!)).toBe('nav-highlight')
    expect(named(page.getByRole('link', { name: 'Releases' }).element())).toBe('nav-tab-releases')
  })
})
