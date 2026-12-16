import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import { CardGridSkeleton, EditorSkeleton, LoadError } from '@/index'
import { mountInApp } from '../mount'

afterEach(() => page.viewport(1280, 900))

const columns = (grid: Element) => getComputedStyle(grid).gridTemplateColumns.split(' ').length

describe('EditorSkeleton', () => {
  it('is a status with the app’s mark and name, and a card with its toolbar’s icons', async () => {
    await mountInApp(() =>
      h(EditorSkeleton, { name: 'Spring issue', label: 'Opening Spring issue…', tools: 4 }, { mark: () => h('svg', { 'data-mark': '' }) }),
    )
    const skeleton = page.getByRole('status', { name: 'Opening Spring issue…' })
    await expect.element(skeleton).toBeVisible()
    await expect.element(page.getByText('Spring issue /')).toBeVisible()
    const root = skeleton.element()
    expect(root.querySelector('[data-mark]')).not.toBeNull()
    expect(root.querySelectorAll('.editor-skeleton-bar[data-place="tools"] .editor-skeleton-bone')).toHaveLength(4)
    expect(root.querySelectorAll('.editor-skeleton-card')).toHaveLength(1)
  })

  it('is drawn on the stage, its dots on a grid that can be set', async () => {
    await mountInApp(() => h('div', { style: '--editor-stage-grid: 24px' }, h(EditorSkeleton)))
    const root = page.getByRole('status', { name: 'Loading…' }).element()
    expect(root.classList.contains('editor-stage')).toBe(true)
    const style = getComputedStyle(root)
    expect(style.backgroundImage).toContain('radial-gradient')
    expect(style.backgroundSize).toBe('24px 24px')
  })

  it('is a grid of cards for a grid editor, one column on a phone', async () => {
    await mountInApp(() => h(EditorSkeleton, { layout: 'grid', tools: 2 }))
    const grid = page.getByRole('status', { name: 'Loading…' }).element().querySelector('.editor-skeleton-frame[data-layout="grid"]')!
    expect(columns(grid)).toBe(3)
    await page.viewport(390, 800)
    await expect.poll(() => columns(grid)).toBe(1)
  })

  it('shows its bars at once when it follows one that just went', async () => {
    // Long enough after the last test's went that this first one waits.
    await new Promise((done) => setTimeout(done, 150))
    const shown = ref('first')
    await mountInApp(() => h(EditorSkeleton, { key: shown.value }))
    expect(document.querySelector('.editor-skeleton[data-following]')).toBeNull()
    shown.value = 'second'
    await expect.poll(() => document.querySelector('.editor-skeleton[data-following]')).not.toBeNull()
  })

  it('shows its bars at once when it’s told it follows a page', async () => {
    await new Promise((done) => setTimeout(done, 150))
    await mountInApp(() => h(EditorSkeleton, { following: true }))
    expect(document.querySelector('.editor-skeleton[data-following]')).not.toBeNull()
  })
})

describe('CardGridSkeleton', () => {
  it('is as many cards as it’s asked, a column more as the screen grows', async () => {
    await page.viewport(390, 800)
    await mountInApp(() => h(CardGridSkeleton, { cards: 4, label: 'Loading the pages' }))
    const skeleton = page.getByRole('region', { name: 'Loading the pages' }).element()
    expect(skeleton.getAttribute('aria-busy')).toBe('true')
    expect(skeleton.querySelectorAll('.card-grid-skeleton-card')).toHaveLength(4)
    const grid = skeleton.querySelector('.card-grid-skeleton-cards')!
    expect(columns(grid)).toBe(1)
    await page.viewport(800, 800)
    await expect.poll(() => columns(grid)).toBe(2)
    await page.viewport(1280, 900)
    await expect.poll(() => columns(grid)).toBe(3)
  })
})

describe('LoadError', () => {
  it('says what’s wrong, with its actions', async () => {
    await mountInApp(() => h(LoadError, { title: 'No server', description: 'Failed to fetch.', actions: [{ label: 'Every library' }] }))
    await expect.element(page.getByText('No server')).toBeVisible()
    await expect.element(page.getByText('Failed to fetch.')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Every library' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
  })

  it('tries again, busy until the retry settles, a failed one left to the page to say', async () => {
    let settle: { done: (value?: unknown) => void; fail: (reason?: unknown) => void } | undefined
    const tries = ref(0)
    const retry = () => {
      tries.value++
      return new Promise((done, fail) => (settle = { done, fail }))
    }
    await mountInApp(() => h(LoadError, { title: 'No server', retry }))
    const button = page.getByRole('button', { name: 'Try again' })
    await button.click()
    await expect.poll(() => button.element().hasAttribute('disabled')).toBe(true)
    await button.click({ force: true })
    expect(tries.value).toBe(1)
    settle!.fail(new Error('Still down'))
    await expect.poll(() => button.element().hasAttribute('disabled')).toBe(false)
  })
})
