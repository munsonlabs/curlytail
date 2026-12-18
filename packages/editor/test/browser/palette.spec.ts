import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { definePlugin } from '@curlytail/editor'
import { card, kit, samples } from '../fixtures'
import { mountStudio } from './mountStudio'

const counted = vi.fn()
const countedOne = vi.fn()
const counter = definePlugin({
  name: 'counter',
  commands: () => [{ id: 'counter', label: 'Counting', items: [{ label: 'Count the words', icon: 'i-lucide-hash', onSelect: counted }] }],
  widgetMenu: () => [{ label: 'Count this widget', icon: 'i-lucide-hash', onSelect: countedOne }],
  shortcuts: [{ label: 'Counting', items: [{ keys: ['c'], label: 'Count the words' }] }],
  tour: (studio) => [{ title: 'Counting', body: 'It counts the words.', enter: () => studio.selectNode('summary') }],
})

describe('the palette, the shortcuts and the tour, in a browser', () => {
  it('finds a plugin’s command by name from ⌘K, and runs it', async () => {
    await mountStudio({ kit, widgets: [card], samples, plugins: [counter] })
    await expect.element(page.getByRole('button', { name: 'More' })).toBeVisible()
    await userEvent.keyboard('{ControlOrMeta>}k{/ControlOrMeta}')
    const search = page.getByPlaceholder('Jump to a widget or an element, or run a command…')
    await expect.element(search).toBeVisible()
    await userEvent.fill(search, 'count the')
    await page.getByRole('option', { name: 'Count the words' }).click()
    await expect.poll(() => counted.mock.calls.length).toBe(1)
  })

  it('opens when it draws, the variants and each variant from ⌘K', async () => {
    const varied = { ...card, variants: [{ id: 'roomy', when: { size: ['wide' as const] }, overrides: {} }] }
    await mountStudio({ kit, widgets: [varied], samples })
    await expect.element(page.getByRole('button', { name: 'More' })).toBeVisible()
    const run = async (typed: string, name: string | RegExp) => {
      await userEvent.keyboard('{ControlOrMeta>}k{/ControlOrMeta}')
      await userEvent.fill(page.getByPlaceholder('Jump to a widget or an element, or run a command…'), typed)
      await page.getByRole('option', { name }).click()
    }
    await run('when it draws', 'When it draws…')
    await expect.element(page.getByRole('dialog', { name: 'When it draws' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await run('variant: roomy', 'Variant: roomy')
    await expect.poll(() => document.querySelector<HTMLElement>('[data-frame-focused]')?.dataset.frameVariant).toBe('roomy')
    await run('new widget', 'New widget or component…')
    await expect.element(page.getByRole('dialog', { name: /New/ })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await run('theme', /^Theme\s*T?$/)
    await expect.poll(() => document.querySelector('[data-panel-button="theme"]')?.getAttribute('aria-pressed')).toBe('true')
    await run('variants and rules', 'Variants and rules…')
    await expect.element(page.getByRole('group', { name: 'The variant the canvas draws' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Add a variant' })).toBeVisible()
  })

  it('draws a plugin’s items in the widget’s ⋯, and runs one', async () => {
    await mountStudio({ kit, widgets: [card], samples, plugins: [counter] })
    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('button', { name: /^More for / }).click()
    await page.getByRole('menuitem', { name: 'Count this widget' }).click()
    await expect.poll(() => countedOne.mock.calls.length).toBe(1)
  })

  it('lists every plugin’s shortcuts beside the studio’s on ?', async () => {
    await mountStudio({ kit, widgets: [card], samples, plugins: [counter] })
    await expect.element(page.getByRole('button', { name: 'More' })).toBeVisible()
    await userEvent.keyboard('?')
    await expect.element(page.getByText('Count the words')).toBeVisible()
    await expect.element(page.getByText('Every command')).toBeVisible()
  })

  it('starts the tour on a first visit, a plugin’s step setting up what it shows before it does', async () => {
    await mountStudio({ kit, widgets: [card], samples, plugins: [counter], tour: true })
    await expect.element(page.getByText('Welcome to the studio')).toBeVisible()
    for (const _ of [1, 2]) await page.getByRole('button', { name: 'Next' }).click()
    await expect.element(page.getByText('It counts the words.')).toBeVisible()
    await expect.poll(() => document.querySelector('.props-panel-title')?.textContent).toBe('Text · summary')
  })

  it('waits for a first visit’s tour until the person’s idle, keeping what they picked and never taking their field', async () => {
    await mountStudio({ kit, widgets: [card], samples, tour: true })
    await page.getByText('Words', { exact: true }).click()
    await expect.poll(() => document.querySelector('.props-panel-title')?.textContent).toBe('Text · summary')
    const field = page.getByRole('textbox', { name: 'text', exact: true })
    await userEvent.click(field)
    for (const letter of 'Hello') {
      await userEvent.keyboard(letter)
      await new Promise((resolve) => setTimeout(resolve, 400))
    }
    await new Promise((resolve) => setTimeout(resolve, 2000))
    expect(document.querySelector('.tour-card')).toBeNull()
    expect(document.activeElement).toBe(field.element())
    ;(field.element() as HTMLElement).blur()
    await expect.element(page.getByText('Welcome to the studio')).toBeVisible()
    expect(document.querySelector('.props-panel-title')?.textContent).toBe('Text · summary')
    await page.getByRole('button', { name: 'Skip' }).click()
    expect(document.querySelector('.props-panel-title')?.textContent).toBe('Text · summary')
  })

  it('starts the tour again from ⋯, once it’s been seen', async () => {
    localStorage.setItem('curlytail-editor:tour-seen', '1')
    await mountStudio({ kit, widgets: [card], samples, tour: true })
    await page.getByRole('button', { name: 'More' }).click()
    await page.getByRole('menuitem', { name: 'Take the tour' }).click()
    await expect.element(page.getByText('Welcome to the studio')).toBeVisible()
  })
})
