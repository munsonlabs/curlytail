import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { readerKit, story } from '../fixtures'
import { mountStudio } from './mountStudio'

const words = () => document.querySelector('[data-frame-focused] [data-node-id="words"]')?.textContent

describe('who’s reading, in a browser', () => {
  it('draws for the reader set in the popover, and logs a tap in Try instead of running it', async () => {
    const read = vi.fn()
    await mountStudio({ kit: readerKit, widgets: [story], samples: [{ id: 'rail' }], context: { subscriber: false, read } })
    await expect.poll(words).toBe('For everyone')
    await page.getByRole('button', { name: 'Who’s reading' }).click()
    await page.getByRole('switch').click()
    await expect.poll(words).toBe('For subscribers')
    await page.getByRole('button', { name: 'Pointer: Try' }).click()
    await page.elementLocator(document.querySelector('[data-frame-focused] [data-node-id="words"]')!).click()
    await page.getByRole('button', { name: 'Actions' }).click()
    await expect.element(page.getByText('read("rail")')).toBeVisible()
    expect(read).not.toHaveBeenCalled()
  })
})
