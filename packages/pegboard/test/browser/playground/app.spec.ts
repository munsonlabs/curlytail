import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { render } from 'vitest-browser-vue'
import App from '../../../playground/app/App/App.vue'

const parts = () => page.getByRole('navigation', { name: 'Parts' })

describe('The playground', () => {
  beforeEach(() => {
    localStorage.clear()
    history.replaceState(null, '', '#/')
  })

  it('opens on the front page, every part a card', async () => {
    await render(App)
    await expect.element(page.getByRole('heading', { level: 1, name: 'What an editor in Vue is made of' })).toBeVisible()
    await expect.element(page.getByRole('heading', { level: 2, name: 'Base' })).toBeVisible()
    await expect.element(page.getByRole('link', { name: /^Buttons and marks/ }).first()).toBeVisible()
  })

  it('opens a part from the list, in its titled frame, with its docs in tabs', async () => {
    await render(App)
    await parts().getByRole('link', { name: 'Number field' }).click()
    await expect.poll(() => location.hash).toBe('#/number-field')
    await expect.element(page.getByRole('heading', { level: 1, name: 'Number field' })).toBeVisible()
    await expect.element(page.getByRole('tab', { name: 'About' })).toHaveAttribute('aria-selected', 'true')

    await page.getByRole('tab', { name: 'Reference' }).click()
    await expect.element(page.getByRole('heading', { name: '<NumberField>' })).toBeVisible()
    await page.getByRole('tab', { name: 'Code' }).click()
    await expect.element(page.getByRole('button', { name: 'Copy' })).toBeVisible()
  })

  it('folds a kind in the list, and finds a part with ⌘K', async () => {
    await render(App)
    const base = parts().getByRole('button', { name: /^Base/ })
    await base.click()
    await expect.element(base).toHaveAttribute('aria-expanded', 'false')
    await expect.element(parts().getByRole('link', { name: 'Tabs', exact: true })).not.toBeInTheDocument()

    await userEvent.keyboard('{Control>}k{/Control}')
    await userEvent.keyboard('Split panes')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('heading', { level: 1, name: 'Split panes' })).toBeVisible()
  })

  it('gives the frame a theme of its own', async () => {
    await render(App)
    await parts().getByRole('link', { name: 'Tabs', exact: true }).click()
    await page.getByRole('button', { name: 'The demo’s theme: Dark' }).click()
    await expect.poll(() => document.querySelector('.demo-stage-canvas')?.classList.contains('dark')).toBe(true)
  })

  it('swaps the sheet for one live part in Props mode, its address saying so, and back', async () => {
    await render(App)
    await parts().getByRole('link', { name: 'Buttons and marks' }).click()
    const stage = page.getByRole('region', { name: 'Buttons and marks' })
    await expect.element(stage.getByText('Variants and colours').first()).toBeVisible()

    await page.getByRole('tab', { name: 'Props' }).click()
    await expect.poll(() => location.hash).toBe('#/base-buttons/props')
    await expect.element(stage.getByText('Your props')).toBeVisible()
    await expect.element(stage.getByText('Variants and colours')).not.toBeInTheDocument()
    await expect.element(stage.getByRole('button', { name: 'Save' })).toBeVisible()

    await page.getByLabelText('label', { exact: true }).fill('Publish')
    await expect.element(stage.getByRole('button', { name: 'Publish' })).toBeVisible()

    history.back()
    await expect.poll(() => location.hash).toBe('#/base-buttons')
    await expect.element(page.getByRole('tab', { name: 'About' })).toHaveAttribute('aria-selected', 'true')
    await expect.element(stage.getByText('Variants and colours').first()).toBeVisible()
    history.forward()
    await expect.element(page.getByRole('tab', { name: 'Props' })).toHaveAttribute('aria-selected', 'true')

    await stage.getByRole('link', { name: 'Back to the sheet' }).click()
    await expect.poll(() => location.hash).toBe('#/base-buttons')
    await expect.element(stage.getByText('Your props')).not.toBeInTheDocument()
  })

  it('opens Props mode from its address, and writes the live part as code once its props are set', async () => {
    history.replaceState(null, '', '#/base-buttons/props')
    await render(App)
    await expect.element(page.getByRole('tab', { name: 'Props' })).toHaveAttribute('aria-selected', 'true')
    await page.getByLabelText('label', { exact: true }).fill('Publish')
    await page.getByLabelText('variant', { exact: true }).click()
    await page.getByRole('option', { name: 'outline' }).click()

    await page.getByRole('tab', { name: 'Code' }).click()
    await expect.poll(() => location.hash).toBe('#/base-buttons')
    const yours = page.getByRole('region', { name: 'Your props as code' })
    await expect
      .poll(() => yours.element().textContent?.replace(/\s+/g, ' '))
      .toContain('<BaseButton label="Publish" icon="i-lucide-check" color="neutral" variant="outline" />')
    await expect.element(yours.getByRole('button', { name: 'Copy' })).toBeVisible()

    await page.getByRole('tab', { name: 'Props' }).click()
    await page.getByRole('button', { name: 'Reset' }).click()
    await page.getByRole('tab', { name: 'Code' }).click()
    await expect.element(page.getByRole('region', { name: 'Your props as code' })).not.toBeInTheDocument()
  })

  it('has no Props mode for a part without controls', async () => {
    history.replaceState(null, '', '#/number-field/props')
    await render(App)
    await expect.element(page.getByRole('heading', { level: 1, name: 'Number field' })).toBeVisible()
    await expect.element(page.getByRole('tab', { name: 'Props' })).not.toBeInTheDocument()
    await expect.element(page.getByText('Your props')).not.toBeInTheDocument()
  })

  it('opens a guide from the front page, its examples drawn live over their code', async () => {
    await render(App)
    await page
      .getByRole('navigation', { name: 'Guides' })
      .getByRole('link', { name: /^Start here/ })
      .click()
    await expect.poll(() => location.hash).toBe('#/start-here')
    await expect.element(page.getByRole('heading', { level: 1, name: 'Start here' })).toBeVisible()
    await expect.element(parts().getByRole('link', { name: 'Start here' })).toHaveAttribute('aria-current', 'page')

    const example = page.getByRole('region', { name: 'Example: FirstPart.vue' })
    await expect.element(example.getByRole('button', { name: 'Say hello' })).toBeVisible()
    await expect.element(example.getByRole('button', { name: 'Copy' })).toBeVisible()
    await expect.poll(() => example.element().textContent).toContain("from '@curlytail/pegboard'")
  })

  it('finds a guide with ⌘K, and draws a feature’s README as a guide', async () => {
    await render(App)
    await userEvent.keyboard('{Control>}k{/Control}')
    await userEvent.keyboard('Docks, in depth')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('heading', { level: 1, name: 'Docks, in depth' })).toBeVisible()
    await expect.element(page.getByRole('cell', { name: 'DockSide', exact: true })).toBeVisible()
  })
})
