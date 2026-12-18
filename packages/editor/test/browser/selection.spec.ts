import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { card, kit, quote, samples } from '../fixtures'
import { mountStudio } from './mountStudio'

const outlines = () => [...document.querySelectorAll<HTMLElement>('.selection-frame')]
const jsonButton = () => document.querySelector<HTMLElement>('[data-panel-button="json"]')

describe('what’s picked on the canvas, in a browser', () => {
  it('is outlined in the focused frame only, named by its block’s label, and not while trying', async () => {
    await mountStudio({ kit, widgets: [quote], samples })
    await page.getByRole('button', { name: 'Frames', exact: true }).click()
    await page.getByRole('button', { name: 'Samples', exact: true }).click()
    await userEvent.keyboard('{Escape}')
    await expect.poll(() => document.querySelectorAll('.studio-canvas-frame').length).toBe(2)
    document.querySelector<HTMLElement>('[data-frame-focused] [data-node-id="words"]')!.click()
    await expect.poll(() => outlines().length).toBe(1)
    expect(outlines()[0]!.querySelector('.selection-frame-tag')?.textContent).toContain(kit.blocks.Text!.label ?? 'Text')
    await page.getByRole('button', { name: 'Try', exact: true }).click()
    await expect.poll(() => outlines().length).toBe(0)
  })

  it('is picked no more once the canvas round the frames is clicked', async () => {
    await mountStudio({ kit, widgets: [card], samples })
    document.querySelector<HTMLElement>('[data-frame-focused] [data-node-id="summary"]')!.click()
    await expect.poll(() => outlines().length).toBe(1)
    document.querySelector<HTMLElement>('.studio-canvas')!.click()
    await expect.poll(() => outlines().length).toBe(0)
  })

  it('is what an issue picked in the toolbar picks, the JSON left closed', async () => {
    const odd: Definition = { ...card, root: { ...card.root, children: [...card.root.children!, { id: 'odd', type: 'Hologram' }] } }
    await mountStudio({ kit, widgets: [odd], samples })
    await expect.poll(() => jsonButton()?.getAttribute('aria-pressed')).toBe('true')
    jsonButton()!.click()
    await expect.poll(() => jsonButton()?.getAttribute('aria-pressed')).toBe('false')
    await page.getByRole('button', { name: '1 error, 0 warnings' }).click()
    await page.getByText(/Unknown block/).click()
    await expect.poll(() => document.querySelector('.props-panel-title')?.textContent).toBe('Hologram · odd')
    expect(jsonButton()?.getAttribute('aria-pressed')).toBe('false')
  })
})
