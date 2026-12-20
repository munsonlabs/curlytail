import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { card, kit, samples } from '../fixtures'
import { mountEditor } from './mountEditor'

const tagged = [...samples, { type: 'article', title: 'Live', tags: ['live'] }]

describe('the rules of when a widget draws, in a browser', () => {
  it('count the samples a rule changed takes, and redraw the canvas on them once saved', async () => {
    await mountEditor({ kit, widgets: [card], samples })
    await expect.poll(() => document.querySelectorAll('.editor-canvas-frame').length).toBe(1)
    await page.getByRole('button', { name: 'When it draws' }).click()
    await expect.element(page.getByText('Takes 1 of 2 samples')).toBeVisible()
    await userEvent.fill(page.getByRole('textbox', { name: 'Value' }), 'nothing')
    await expect.element(page.getByText('Takes 0 of 2 samples')).toBeVisible()
    await userEvent.fill(page.getByRole('textbox', { name: 'Value' }), 'quote')
    await expect.element(page.getByText('Takes 1 of 2 samples')).toBeVisible()
    await page.getByRole('button', { name: 'Save' }).click()
    await expect.poll(() => document.querySelector('.editor-canvas-frame .canvas-frame-label')?.textContent).toBe('Sample 1')
  })

  it('add a rule, change its test and value, turn it round with Not, and remove one, all saved together', async () => {
    const { mounted } = await mountEditor({ kit, widgets: [card], samples: tagged })
    await page.getByRole('button', { name: 'When it draws' }).click()
    await expect.element(page.getByText('Takes 2 of 3 samples')).toBeVisible()
    await page.getByRole('button', { name: 'Add a rule' }).click()
    const second = page.getByRole('combobox', { name: 'What it reads' }).nth(1)
    await userEvent.fill(second, 'title')
    await page.getByRole('option', { name: 'title', exact: true }).click()
    await expect.element(second).toHaveValue('title')
    // The path's suggestions may still be shutting as the test's list is clicked open: clicked again only while it's shut.
    // Held as the element itself, as an open list hides the rest of the page from getByRole.
    await expect.element(page.getByRole('combobox', { name: 'Test' }).nth(1)).toBeInTheDocument()
    const test = page.getByRole('combobox', { name: 'Test' }).nth(1).element()
    await expect
      .poll(async () => {
        if (test.getAttribute('aria-expanded') !== 'true') await userEvent.click(test)
        return !!page.getByRole('option', { name: 'is one of' }).query()
      })
      .toBe(true)
    await page.getByRole('option', { name: 'is one of' }).click()
    await userEvent.fill(page.getByRole('textbox', { name: 'Value' }).nth(1), 'Live, Gone')
    await expect.element(page.getByText('Takes 1 of 3 samples')).toBeVisible()
    await page.getByRole('switch').nth(1).click()
    await expect.element(page.getByText('Takes 1 of 3 samples')).toBeVisible()
    await page.getByRole('button', { name: 'Remove the rule' }).first().click()
    await expect.element(page.getByText('Takes 2 of 3 samples')).toBeVisible()
    await page.getByRole('button', { name: 'Save' }).click()
    await expect.poll(() => mounted.widgets[0]!.match).toEqual([{ path: '!title', op: 'in', value: ['Live', 'Gone'] }])
  })

  it('change nothing on Cancel', async () => {
    const { mounted } = await mountEditor({ kit, widgets: [card], samples })
    await page.getByRole('button', { name: 'When it draws' }).click()
    await userEvent.fill(page.getByRole('textbox', { name: 'Value' }), 'quote')
    await expect.element(page.getByText('Takes 1 of 2 samples')).toBeVisible()
    await page.getByRole('button', { name: 'Cancel' }).click()
    await expect.element(page.getByRole('button', { name: 'Save' })).not.toBeInTheDocument()
    expect(mounted.widgets[0]!.match).toEqual(card.match)
    await page.getByRole('button', { name: 'When it draws' }).click()
    await expect.element(page.getByRole('textbox', { name: 'Value' })).toHaveValue('article')
  })
})
