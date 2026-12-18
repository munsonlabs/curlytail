import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { readerKit, story } from '../fixtures'
import { createKit, defineContextSource } from '@curlytail/core'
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
    await page.getByRole('button', { name: 'Try', exact: true }).click()
    await page.elementLocator(document.querySelector('[data-frame-focused] [data-node-id="words"]')!).click()
    await page.getByRole('button', { name: 'Actions' }).click()
    await expect.element(page.getByText('read("rail")')).toBeVisible()
    expect(read).not.toHaveBeenCalled()
  })

  it('offers the kit’s context fields each with its own control, any other value after, counting those set', async () => {
    const appKit = createKit({
      sources: [
        defineContextSource({
          fields: { subscriber: { type: 'boolean', description: 'Pays for the paper' }, edition: { type: 'string', options: ['uk', 'us'] } },
        }),
      ],
    })
    await mountStudio({ kit: appKit, widgets: [story], samples: [{ id: 'rail' }], context: { subscriber: false, region: 'north' } })
    const button = page.getByRole('button', { name: 'Who’s reading' })
    await expect.element(button).toHaveTextContent('1')
    await button.click()
    await expect.element(page.getByText('What the preview’s reader is, as widgets and layouts read it.')).toBeVisible()
    const rows = () => [...document.querySelectorAll<HTMLElement>('[data-context]')].map((row) => row.dataset.context)
    expect(rows()).toEqual(['subscriber', 'edition', 'region'])
    expect(document.querySelector('[data-context="subscriber"]')!.getAttribute('title')).toBe('Pays for the paper')
    await page.elementLocator(document.querySelector('[data-context="subscriber"] [role="switch"]')!).click()
    await expect.element(button).toHaveTextContent('2')
    await page.getByRole('combobox', { name: 'app.edition' }).click()
    await page.getByRole('option', { name: 'us' }).click()
    await expect.element(button).toHaveTextContent('3')
  })

  it('picks nothing as the Sample popover opens', async () => {
    await mountStudio({ kit: readerKit, widgets: [story], samples: [{ id: 'rail' }], context: { subscriber: true, read: () => {} } })
    document.querySelector<HTMLElement>('[data-frame-focused] [data-node-id="words"]')!.click()
    await expect.poll(() => document.querySelectorAll('.selection-frame').length).toBe(1)
    await page.getByRole('button', { name: 'Sample', exact: true }).click()
    await expect.poll(() => document.querySelectorAll('.selection-frame').length).toBe(0)
  })
})
