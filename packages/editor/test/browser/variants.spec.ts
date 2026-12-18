import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { card, kit, samples } from '../fixtures'
import { mountEditor } from './mountEditor'

const wide: Definition = { ...card, variants: [{ id: 'roomy', when: { size: ['wide'] }, overrides: { summary: { hidden: true } } }] }
const frame = () => document.querySelector<HTMLElement>('[data-frame-focused]')

describe('a pinned variant, in a browser', () => {
  it('is drawn at a width its rules hold at, said in a hint, until Back to base', async () => {
    await mountEditor({ kit, widgets: [wide], samples })
    await expect.poll(() => frame()?.dataset.frameVariant).toBe('base')
    await page.getByRole('button', { name: 'Variant', exact: true }).click()
    await page.getByRole('group', { name: 'The variant the canvas draws' }).getByRole('button', { name: 'roomy' }).click()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => frame()?.dataset.frameVariant).toBe('roomy')
    await expect.poll(() => Math.round(frame()!.querySelector('[data-widget]')!.getBoundingClientRect().width)).toBe(520)
    expect(frame()!.querySelector('[data-node-id="summary"]')).toBeNull()
    await page.getByRole('button', { name: 'Back to base' }).click()
    await expect.poll(() => frame()?.dataset.frameVariant).toBe('base')
  })

  it('says on each frame and in a hint which variant draws at its width, and Follow edits whichever does', async () => {
    const adaptive: Definition = { ...card, variants: [{ id: 'tight', when: { size: ['narrow'] }, overrides: {} }] }
    const { mounted } = await mountEditor({ kit, widgets: [adaptive], samples })
    const hint = () => document.querySelector<HTMLElement>('.variant-hint')
    await expect.poll(() => hint()?.textContent).toContain('At 360px:')
    await expect.poll(() => hint()?.textContent).toContain('no variant applies')
    await page.getByRole('button', { name: 'Follow' }).click()
    await expect.poll(() => hint()?.dataset.hint).toBe('following')
    await page.getByRole('button', { name: 'Width: Narrow' }).click()
    await expect.poll(() => hint()?.textContent).toContain('at 280px edits go to tight')
    expect(frame()!.querySelector('.editor-canvas-variant')?.textContent).toContain('tight')
    frame()!.querySelector<HTMLElement>('[data-node-id="summary"]')!.click()
    await expect.poll(() => document.querySelector('[data-prop="text"] input')).toBeTruthy()
    await userEvent.fill(page.elementLocator(document.querySelector('[data-prop="text"] input')!), 'Narrow words')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => mounted.widgets[0]!.variants![0]!.overrides).toEqual({ summary: { props: { text: 'Narrow words' } } })
    await page.getByRole('button', { name: 'Stop' }).click()
    await expect.poll(() => hint()?.dataset.hint).toBe('automatic')
  })

  it('picks Automatic, Follow or a variant from the Variant popover, and edits the variants there', async () => {
    const { mounted } = await mountEditor({ kit, widgets: [wide], samples })
    const hint = () => document.querySelector<HTMLElement>('.variant-hint')
    const choice = (label: string) =>
      page.getByRole('group', { name: 'The variant the canvas draws' }).getByRole('button', { name: label, exact: true })
    await page.getByRole('button', { name: 'Variant', exact: true }).click()
    await choice('Follow').click()
    await expect.poll(() => hint()?.dataset.hint).toBe('following')
    await expect.element(choice('Follow')).toHaveAttribute('aria-pressed', 'true')
    await choice('roomy').click()
    await expect.poll(() => frame()?.dataset.frameVariant).toBe('roomy')
    await expect.element(choice('roomy')).toHaveAttribute('aria-pressed', 'true')
    await choice('Automatic').click()
    await expect.poll(() => hint()?.dataset.hint).toBe('automatic')
    const roomy = page.elementLocator(document.querySelector('.variants-popover [data-variant="roomy"]')!)
    await roomy.getByRole('radio', { name: 'Dark' }).click()
    await expect.poll(() => mounted.widgets[0]!.variants![0]!.when).toEqual({ size: ['wide'], scheme: 'dark' })
    await page.getByRole('button', { name: 'Add a variant' }).click()
    await expect.poll(() => mounted.widgets[0]!.variants!.map((variant) => variant.id)).toEqual(['roomy', 'variant-1'])
    await expect.element(choice('variant-1')).toHaveAttribute('aria-pressed', 'true')
  })

  it('has no Variant button in Simple', async () => {
    await mountEditor({ kit, widgets: [wide], samples })
    await expect.element(page.getByRole('button', { name: 'Variant', exact: true })).toBeVisible()
    await page.getByRole('radio', { name: 'Simple' }).click()
    await expect.element(page.getByRole('button', { name: 'Variant', exact: true })).not.toBeInTheDocument()
  })
})
