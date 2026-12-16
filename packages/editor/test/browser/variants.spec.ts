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
})
