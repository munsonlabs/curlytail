import { afterEach, describe, expect, inject, it } from 'vite-plus/test'

afterEach(() => document.body.replaceChildren())

describe('an install built with its element', () => {
  it('draws a widget on a plain page that loads element.js, from the studio its app.json names, its library’s fonts in the page’s head', async () => {
    await import(/* @vite-ignore */ `${inject('site')}/curlytail/element.js`)
    document.body.innerHTML = '<curlytail-widget library="news" widget="greeting"></curlytail-widget>'
    await expect
      .poll(() => document.querySelector('curlytail-widget')?.shadowRoot?.textContent ?? '', { timeout: 10_000 })
      .toContain('Hello from the install')
    const stylesheet = document.querySelector('curlytail-widget')!.shadowRoot!.querySelector<HTMLLinkElement>('link[rel="stylesheet"]')
    expect(stylesheet?.href).toMatch(/\/curlytail\/[0-9a-f]{12}\/element\/build\.css$/)
    expect(document.head.querySelector(`link[rel="stylesheet"][href="${inject('site')}/published/news/fonts.css"]`)).not.toBeNull()
  })
})
