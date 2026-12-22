import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { DocsTree } from '@/index'
import { mountInApp } from '../mount'

const GROUPS = [
  {
    title: 'Getting started',
    icon: 'i-lucide-rocket',
    pages: [
      { title: 'Introduction', to: '/guide/introduction' },
      { title: 'Installing', to: '/guide/installing' },
    ],
  },
  { title: 'Concepts', pages: [{ title: 'Kits', to: '/guide/kits' }] },
]

describe('DocsTree', () => {
  it('lists each folder’s pages under it, open, and marks the open page', async () => {
    await mountInApp(() => h(DocsTree, { groups: GROUPS, current: '/guide/installing' }))
    const tree = page.getByRole('navigation', { name: 'Pages' })
    await expect.element(tree).toBeVisible()
    await expect.element(page.getByText('Getting started')).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Kits' })).toBeVisible()
    expect(page.getByRole('link', { name: 'Installing' }).element().getAttribute('aria-current')).toBe('page')
    expect(page.getByRole('link', { name: 'Introduction' }).element().hasAttribute('aria-current')).toBe(false)
    expect(page.getByRole('link', { name: 'Introduction' }).element().getAttribute('href')).toBe('/guide/introduction')
  })

  it('lists a group without a title as its pages alone, at the tree’s top', async () => {
    await mountInApp(() => h(DocsTree, { groups: [{ pages: [{ title: 'The look', to: '/pegboard/the-look' }] }, ...GROUPS] }))
    const look = page.getByRole('link', { name: 'The look' })
    await expect.element(look).toBeVisible()
    const top = document.querySelector('.docs-tree ul')!
    expect(look.element().closest('li')!.parentElement).toBe(top)
  })

  it('says which page was picked', async () => {
    const select = vi.fn()
    await mountInApp(() => h(DocsTree, { groups: GROUPS, current: '/guide/installing', onSelect: select }))
    const kits = page.getByRole('link', { name: 'Kits' }).element()
    kits.addEventListener('click', (event) => event.preventDefault(), { once: true })
    ;(kits as HTMLElement).click()
    expect(select).toHaveBeenCalledWith(GROUPS[1].pages[0])
  })
})
