import { describe, expect, it } from 'vite-plus/test'
import { mountInspector } from './mountInspector'

const pressed = () =>
  [...document.querySelectorAll<HTMLElement>('[data-panel-button]')]
    .filter((button) => button.getAttribute('aria-pressed') === 'true')
    .map((button) => button.dataset.panelButton)

describe('The studio’s panels with the inspector, in a browser', () => {
  it('open Layers and the JSON on a first visit, and nothing else', async () => {
    await mountInspector()
    await expect.poll(() => document.querySelectorAll('[data-panel-button]').length).toBeGreaterThan(0)
    await expect.poll(pressed).toEqual(['layers', 'json'])
  })

  it('open as a person last left them, once they have', async () => {
    localStorage.setItem('curlytail-editor:open', JSON.stringify({ layers: true, json: false, theme: true }))
    await mountInspector()
    await expect.poll(() => document.querySelectorAll('[data-panel-button]').length).toBeGreaterThan(0)
    await expect.poll(pressed).toEqual(['layers', 'theme'])
  })
})
