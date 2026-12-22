import { afterEach, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { DocsOnThisPage } from '@/index'
import { mountInApp } from '../mount'

const HEADINGS = [
  { id: 'install', text: 'Install', depth: 2 },
  { id: 'with-npm', text: 'With npm', depth: 3 },
  { id: 'import-it', text: 'Import it', depth: 2 },
]

afterEach(() => window.scrollTo(0, 0))

const section = (heading: (typeof HEADINGS)[number]) => [h('h2', { id: heading.id }, heading.text), h('p', { style: 'height: 900px' }, 'Words')]
const current = () => document.querySelector('.docs-on-this-page [aria-current="location"]')?.textContent

it('lists a page’s headings, a deeper one further in, and marks the one being read as the page scrolls', async () => {
  await mountInApp(() => [h('main', HEADINGS.flatMap(section)), h(DocsOnThisPage, { headings: HEADINGS, ui: { root: 'fixed-toc' } })])
  const nav = page.getByRole('navigation', { name: 'On this page' })
  await expect.element(nav).toBeVisible()
  expect(page.getByRole('link', { name: 'With npm' }).element().getAttribute('href')).toBe('#with-npm')
  const indent = (name: string) => page.getByRole('link', { name }).element().getBoundingClientRect().left
  const padding = (name: string) => parseFloat(getComputedStyle(page.getByRole('link', { name }).element()).paddingInlineStart)
  expect(indent('With npm')).toBe(indent('Install'))
  expect(padding('With npm')).toBeGreaterThan(padding('Install'))
  await expect.poll(current).toBe('Install')

  document.getElementById('with-npm')!.scrollIntoView()
  await expect.poll(current).toBe('With npm')
  window.scrollTo(0, document.documentElement.scrollHeight)
  await expect.poll(current).toBe('Import it')
  window.scrollTo(0, 0)
  await expect.poll(current).toBe('Install')
})
