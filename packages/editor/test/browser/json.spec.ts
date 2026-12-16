import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { card, kit, quote, samples } from '../fixtures'
import { mountEditor } from './mountEditor'

const json = () => page.getByRole('textbox', { name: 'The widget as JSON' })
const typedSelection = () => document.getSelection()?.toString()

describe('the JSON, in a browser', () => {
  it('redraws the canvas as a widget is typed, and leaves it as it was while what’s typed isn’t one', async () => {
    await mountEditor({ kit, widgets: [card, quote], samples })
    await expect.element(json()).toBeVisible()
    await userEvent.fill(json(), JSON.stringify({ ...card, root: { id: 'card', type: 'Text', props: { text: 'Typed' } } }))
    await expect.element(page.getByText('Typed', { exact: true })).toBeVisible()
    await userEvent.keyboard('{Backspace}')
    await expect.element(page.getByText('Not applied')).toBeVisible()
    await expect.element(page.getByText('Typed', { exact: true })).toBeVisible()
  })

  it('shows the node an issue is at, picked in the JSON from the list under it, and picks it from the toolbar', async () => {
    await mountEditor({ kit, widgets: [{ ...card, root: { id: 'odd', type: 'Hologram' } }, quote], samples })
    await page.getByRole('button', { name: '#odd Unknown block "Hologram"' }).click()
    await expect.poll(typedSelection).toBe('"id": "odd"')
    await userEvent.click(page.getByRole('button', { name: '1 error, 0 warnings' }))
    document.getSelection()?.removeAllRanges()
    await page.getByRole('dialog').getByRole('button', { name: '#odd Unknown block "Hologram"' }).click()
    await expect.poll(() => document.querySelector('.props-panel-title')?.textContent).toBe('Hologram · odd')
    expect(typedSelection()).not.toBe('"id": "odd"')
  })
})
