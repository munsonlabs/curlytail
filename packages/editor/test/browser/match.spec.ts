import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { card, kit, samples } from '../fixtures'
import { mountStudio } from './mountStudio'

describe('the rules of when a widget draws, in a browser', () => {
  it('say a rule changed in words, and redraw the canvas on the samples it takes once saved', async () => {
    await mountStudio({ kit, widgets: [card], samples })
    await expect.poll(() => document.querySelectorAll('.studio-canvas-frame').length).toBe(1)
    await page.getByRole('button', { name: 'When it draws' }).click()
    await expect.element(page.getByText('Data whose type is article')).toBeVisible()
    await userEvent.fill(page.getByRole('textbox', { name: 'Value' }), 'quote')
    await expect.element(page.getByText('Data whose type is quote')).toBeVisible()
    await page.getByRole('button', { name: 'Save' }).click()
    await expect.poll(() => document.querySelector('.studio-canvas-frame .canvas-frame-label')?.textContent).toBe('Sample 1')
  })
})
