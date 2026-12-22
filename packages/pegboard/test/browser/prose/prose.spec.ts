import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { Prose } from '@/index'
import { mountInApp, stubRouter } from '../mount'

const HTML = `<h2 id="setup"><a href="#setup">Setup</a></h2>
<p>Read <a href="/guide/installing">Installing</a>, or <a href="https://example.com/elsewhere">elsewhere</a>, then <code>import</code> it.</p>
<table><thead><tr><th>Name</th><th>What it is</th></tr></thead><tbody><tr><td><span style="white-space: nowrap">${'wide '.repeat(80)}</span></td><td>A cell</td></tr></tbody></table>`

describe('Prose', () => {
  it('draws a heading as a link to its own anchor, a # after its words on hover, kept clear of a header when jumped to', async () => {
    await mountInApp(() => h('div', { style: '--prose-scroll-margin: 5rem' }, h(Prose, { html: HTML })))
    const heading = page.getByRole('heading', { level: 2, name: 'Setup' })
    await expect.element(heading).toBeVisible()
    const anchor = heading.element().querySelector('a')!
    expect(anchor.getAttribute('href')).toBe('#setup')
    expect(getComputedStyle(anchor, '::after').content).toBe('"#"')
    expect(getComputedStyle(heading.element()).scrollMarginTop).toBe('80px')
  })

  it('styles inline code apart from its words, and scrolls a table wider than the page sideways in its own box', async () => {
    await mountInApp(() => h('div', { style: 'width: 30rem' }, h(Prose, { html: HTML })))
    const code = page.getByText('import', { exact: true }).element()
    expect(getComputedStyle(code).fontFamily).toContain('monospace')
    const table = document.querySelector('.prose table')!
    expect(table.getBoundingClientRect().width).toBeLessThanOrEqual(480)
    expect(table.scrollWidth).toBeGreaterThan(table.clientWidth)
  })

  it('sends a click on a link to the site through the app’s router, and leaves one to another site to the browser', async () => {
    const push = vi.fn()
    await mountInApp(() => h(Prose, { html: HTML }), [stubRouter(push)])
    await page.getByRole('link', { name: 'Installing' }).click()
    expect(push).toHaveBeenCalledWith('/guide/installing')
    // Kept from leaving the test's page once the browser has it: the router mustn't have taken it first.
    let leftToTheBrowser = false
    document.addEventListener('click', (event) => (leftToTheBrowser = !event.defaultPrevented) && event.preventDefault(), { once: true })
    ;(page.getByRole('link', { name: 'elsewhere' }).element() as HTMLElement).click()
    expect(leftToTheBrowser).toBe(true)
    expect(push).toHaveBeenCalledTimes(1)
  })

  it('draws what’s slotted in when it’s given no HTML', async () => {
    await mountInApp(() => h(Prose, null, () => h('p', 'Slotted words')))
    await expect.element(page.getByText('Slotted words')).toBeVisible()
    expect(page.getByText('Slotted words').element().parentElement!.classList.contains('prose')).toBe(true)
  })
})
