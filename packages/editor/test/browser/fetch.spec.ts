import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { card, kit, samples } from '../fixtures'
import { mountEditor } from './mountEditor'

const answer = `data:application/json,${encodeURIComponent(JSON.stringify({ headline: 'From the feed' }))}`

describe('a widget’s fetch, in a browser', () => {
  it('is added, given a URL, and tried live, its answer what can be bound', async () => {
    await mountEditor({ kit, widgets: [card], samples })
    await page.getByRole('button', { name: 'Data', exact: true }).first().click()
    await page.getByRole('button', { name: 'Fetch from a URL' }).click()
    const url = page.getByRole('textbox', { name: 'Its URL' })
    await userEvent.fill(url, answer)
    await userEvent.keyboard('{Tab}')
    await page.getByRole('button', { name: 'Try it' }).click()
    await expect.element(page.getByText('fetch.feed.data.headline')).toBeVisible()
    await expect.element(page.getByText('From the feed')).toBeVisible()
  })

  it('offers what a tried fetch answered to bind, once it’s been tried', async () => {
    await mountEditor({ kit, widgets: [{ ...card, fetch: { feed: { url: answer } } }], samples })
    await page.getByRole('button', { name: 'Data', exact: true }).first().click()
    await page.getByRole('button', { name: 'Try it' }).click()
    await expect.element(page.getByText('fetch.feed.data.headline')).toBeVisible()
    document.querySelector<HTMLElement>('[data-frame-focused] [data-node-id="summary"]')!.click()
    await page.getByRole('button', { name: 'Always: add a rule' }).click()
    const path = page.getByRole('combobox', { name: 'What it reads' })
    await userEvent.fill(path, 'fetch.feed.data.h')
    await expect.element(page.getByRole('option', { name: 'fetch.feed.data.headline' })).toBeVisible()
  })
})
