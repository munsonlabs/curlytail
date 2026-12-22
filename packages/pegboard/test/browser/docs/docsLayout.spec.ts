import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { DocsLayout } from '@/index'
import { mountInApp } from '../mount'

afterEach(() => page.viewport(1280, 900))

const PROPS = {
  tabs: [
    { label: 'Guide', to: '/guide/introduction', current: true },
    { label: 'Core', to: '/core/introduction' },
  ],
  groups: [{ title: 'Getting started', pages: [{ title: 'Introduction', to: '/guide/introduction' }] }],
  headings: [{ id: 'what-it-is', text: 'What it is', depth: 2 }],
  search: [{ title: 'Introduction', to: '/guide/introduction', section: 'Guide' }],
  current: '/guide/introduction',
  source: 'https://example.com/source',
}

function mountLayout(props: Record<string, unknown> = PROPS) {
  return mountInApp(() =>
    h(DocsLayout, props, {
      logo: () => h('strong', 'Example'),
      default: () => h('h2', { id: 'what-it-is' }, 'What it is'),
      footer: () => 'Made up',
    }),
  )
}

const SECTIONS = ['Guide', 'Core concepts', 'The SDK', 'Pegboard', 'The AI command', 'Studio package'].map((label, at) => ({
  label,
  icon: 'i-lucide-book-open',
  to: `/section-${at}`,
  current: at === 1,
}))

// The docs' own six tabs, shorter than SECTIONS, for the narrowest phones.
const SITE_TABS = ['Guide', 'Core', 'SDK', 'Pegboard', 'AI command', 'Studio'].map((label, at) => ({ ...SECTIONS[at], label }))

function mountSections(logo = 'Curlytail’s documentation', tabs = SECTIONS) {
  return mountInApp(() => h(DocsLayout, { ...PROPS, tabs }, { logo: () => h('strong', logo) }))
}

const header = () => document.querySelector('.docs-layout-header')!
const pills = () => [...header().querySelectorAll('[data-head-bar]')].map((pill) => pill.getBoundingClientRect())
const pageWidth = () => document.documentElement.clientWidth

/** Every pill on one row, one after another, none past the page's edge, and nothing scrolling sideways. */
function fitsInOneRow() {
  const all = pills()
  expect(all).toHaveLength(3)
  expect(new Set(all.map((pill) => Math.round(pill.top))).size).toBe(1)
  for (const [at, pill] of all.entries()) {
    expect(pill.left).toBeGreaterThanOrEqual(0)
    expect(pill.right).toBeLessThanOrEqual(pageWidth())
    if (at) expect(pill.left).toBeGreaterThan(all[at - 1].right)
  }
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(pageWidth())
}

const shown = (element: Element | null) => !!element && getComputedStyle(element).display !== 'none'

describe('DocsLayout', () => {
  it('lays a wide page out with its header, tabs, tree, page and headings, the tree on the left', async () => {
    await page.viewport(1400, 900)
    await mountLayout()
    await expect.element(page.getByRole('main')).toBeVisible()
    await expect.element(page.getByText('Example')).toBeVisible()
    await expect.element(page.getByRole('navigation', { name: 'Sections' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Search the docs' })).toBeVisible()
    await expect.element(page.getByRole('link', { name: 'Its source' })).toBeVisible()
    const tree = page.getByRole('navigation', { name: 'Pages' }).element()
    const headings = page.getByRole('navigation', { name: 'On this page' }).element()
    const main = page.getByRole('main').element()
    expect(tree.getBoundingClientRect().right).toBeLessThan(main.getBoundingClientRect().left)
    expect(headings.getBoundingClientRect().left).toBeGreaterThan(main.getBoundingClientRect().right)
    expect(shown(document.querySelector('.docs-layout-menu'))).toBe(false)
    await expect.element(page.getByText('Made up')).toBeVisible()
  })

  it('folds its pills to fit as the studio’s header does, one row at every width, none overlapping', async () => {
    const levels: number[] = []
    for (const width of [1440, 1024, 768, 640, 520, 390]) {
      await page.viewport(width, 900)
      const view = await mountSections()
      await expect.poll(() => header().hasAttribute('data-fitted')).toBe(true)
      const level = Number(header().getAttribute('data-folded'))
      levels.push(level)
      fitsInOneRow()
      expect(!!header().querySelector('.page-tabs-tab .base-button-label, .page-tabs-tab:not([aria-label])')).toBe(level < 1)
      expect(!!header().querySelector('.page-tabs [aria-haspopup]')).toBe(level >= 2)
      expect(header().querySelector('.docs-search')!.hasAttribute('data-compact')).toBe(level >= 3)
      expect(!!header().querySelector('[aria-label="More"]')).toBe(level >= 4)
      await view.unmount()
    }
    // Every level, a step at a time as the width goes: whole, the tabs' icons, one tab's menu, search's icon, More.
    expect(levels).toEqual([0, 1, 1, 2, 3, 4])
  })

  it('stops at the tabs’ icons once they fit, however wide the open tab’s label was, its highlight sliding in', async () => {
    await page.viewport(1024, 900)
    const wide = document.createElement('style')
    wide.textContent = '.docs-layout-header { letter-spacing: 0.35em }'
    document.head.append(wide)
    try {
      const view = await mountSections()
      await expect.poll(() => header().hasAttribute('data-fitted')).toBe(true)
      expect(header().getAttribute('data-folded')).toBe('1')
      fitsInOneRow()
      await view.unmount()
    } finally {
      wide.remove()
    }
  })

  it('never scrolls sideways at any width from 320 up, folding as far as it needs', async () => {
    for (const width of [320, 390, 430, 768, 1024, 1440]) {
      await page.viewport(width, 900)
      const view = await mountSections('Curlytail', SITE_TABS)
      await expect.poll(() => header().hasAttribute('data-fitted')).toBe(true)
      fitsInOneRow()
      await view.unmount()
    }
  })

  it('folds further on a page with a margin, so no pill runs past its header and is clipped there', async () => {
    await page.viewport(320, 900)
    document.body.style.margin = '16px'
    try {
      const view = await mountSections('Curlytail', SITE_TABS)
      await expect.poll(() => header().hasAttribute('data-fitted')).toBe(true)
      const { left, right } = header().getBoundingClientRect()
      for (const pill of pills()) {
        expect(pill.left).toBeGreaterThanOrEqual(left)
        expect(pill.right).toBeLessThanOrEqual(right)
      }
      await view.unmount()
    } finally {
      document.body.style.margin = ''
    }
  })

  it('folds on a phone 430 by 932, its header never widening the page, which a phone would zoom out to show', async () => {
    await page.viewport(430, 932)
    await mountSections()
    await expect.poll(() => header().hasAttribute('data-fitted')).toBe(true)
    expect(Number(header().getAttribute('data-folded'))).toBeGreaterThanOrEqual(2)
    fitsInOneRow()
  })

  it('folds again as the window narrows, and unfolds as it widens', async () => {
    await page.viewport(1440, 900)
    await mountSections()
    await expect.poll(() => header().getAttribute('data-folded')).toBe('0')
    await page.viewport(430, 900)
    await expect.poll(() => Number(header().getAttribute('data-folded'))).toBeGreaterThanOrEqual(2)
    fitsInOneRow()
    await page.viewport(1440, 900)
    await expect.poll(() => header().getAttribute('data-folded')).toBe('0')
    fitsInOneRow()
  })

  it('keeps its header at the top as the page scrolls', async () => {
    await page.viewport(1400, 600)
    await mountInApp(() => h(DocsLayout, PROPS, { default: () => h('div', { style: 'height: 3000px' }, 'Long') }))
    await expect.element(page.getByText('Long')).toBeVisible()
    window.scrollTo(0, 1500)
    await expect.poll(() => document.querySelector('.docs-layout-header')!.getBoundingClientRect().top).toBe(0)
    window.scrollTo(0, 0)
  })

  it('on a phone, puts the tree in a drawer its menu button opens', async () => {
    await page.viewport(390, 844)
    await mountLayout()
    await expect.element(page.getByRole('main')).toBeVisible()
    expect(shown(document.querySelector('.docs-layout-tree'))).toBe(false)
    expect(shown(document.querySelector('.docs-layout-headings'))).toBe(false)
    await page.getByRole('button', { name: 'Open the pages' }).click()
    const drawer = page.getByRole('dialog', { name: 'Pages' })
    await expect.element(drawer).toBeVisible()
    await expect.element(drawer.getByRole('link', { name: 'Introduction' })).toBeVisible()
  })

  it('gives a page without a tree, a home page, the whole width', async () => {
    await page.viewport(1400, 900)
    await mountLayout({ tabs: PROPS.tabs })
    await expect.element(page.getByRole('main')).toBeVisible()
    expect(document.querySelector('.docs-layout-tree')).toBeNull()
    expect(document.querySelector('.docs-layout-menu')).toBeNull()
    expect(page.getByRole('main').element().getBoundingClientRect().width).toBeGreaterThan(1200)
  })
})
