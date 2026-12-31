import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { mountInspector, openPanels } from './mountInspector'

describe('The studio’s panels with the inspector, in a browser', () => {
  it('open Layers and the JSON on a first visit, and nothing else', async () => {
    await mountInspector()
    await expect.poll(openPanels).toEqual(['layers', 'json'])
  })

  it('open as a person last left them, once they have', async () => {
    localStorage.setItem('curlytail-editor:open', JSON.stringify({ layers: true, json: false, theme: true }))
    await mountInspector()
    await expect.poll(openPanels).toEqual(['layers', 'theme'])
  })

  it('give Layers and Insert buttons of their own beside the Panels menu, which lists the rest', async () => {
    await mountInspector()
    const buttons = () => [...document.querySelectorAll('[data-bottom-bar] [data-panel-button]')].map((button) => button.getAttribute('aria-label'))
    await expect.poll(buttons).toEqual(['Layers', 'Insert', 'Panels'])
    await page.getByRole('button', { name: 'Panels', exact: true }).click()
    const items = () => [...document.querySelectorAll('[role="menuitemcheckbox"] [data-slot="itemLabel"]')].map((label) => label.textContent)
    await expect.poll(items).toContain('JSON')
    expect(items()).not.toContain('Layers')
    expect(items()).not.toContain('Insert')
    await userEvent.keyboard('{Escape}')
  })
})
