import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { render } from 'vitest-browser-vue'
import { AppPage, DraftCard, libraryKit, svgMark } from '@curlytail/editor'
import { BaseApp } from '@curlytail/pegboard'
import { card, kit, samples } from '../fixtures'

const inApp = (draw: () => unknown) => render({ render: () => h(BaseApp, null, draw) })

afterEach(() => page.viewport(1280, 800))

describe('the page frame, in a browser', () => {
  it('lays every page out at the same width, centred, with a gutter on a phone', async () => {
    await page.viewport(1280, 800)
    await inApp(() => h(AppPage, { title: 'Sport', crumbs: [{ label: 'Every library', href: '/' }, { label: 'Sport' }] }))
    await expect.element(page.getByRole('heading', { name: 'Sport' })).toBeVisible()
    const main = () => document.querySelector('main')!.getBoundingClientRect()
    expect(main().width).toBe(1056)
    expect(Math.round(main().left)).toBe(Math.round((1280 - 1056) / 2))
    await page.viewport(390, 800)
    await expect.poll(() => main().width).toBe(390 - 48)
    await expect.element(page.getByRole('link', { name: 'Every library' })).toBeVisible()
  })

  it('draws a pasted mark cleaned of anything that could run', async () => {
    const Mark = svgMark('<svg viewBox="0 0 1 1" onload="alert(1)"><script>alert(2)</script><path d="M0 0h1v1z"/></svg>')
    const { container } = await inApp(() => h(Mark))
    await expect.poll(() => container.querySelector('path')).not.toBeNull()
    expect(container.innerHTML).not.toMatch(/onload|<script/)
  })

  it('draws a draft small in its card, in the library’s look, on the sample it takes', async () => {
    await inApp(() =>
      h('div', { style: 'width: 18rem' }, h(DraftCard, { definition: card, kit: libraryKit(kit, { vars: { '--w-accent': 'red' } }), samples })),
    )
    await expect.element(page.getByText('Rail strike called off')).toBeVisible()
    const widget = document.querySelector<HTMLElement>('.preview-card-preview')!
    const stage = widget.parentElement!.getBoundingClientRect()
    const drawn = widget.getBoundingClientRect()
    expect(drawn.width).toBeLessThan(stage.width)
    expect(drawn.left).toBeGreaterThanOrEqual(stage.left)
    expect(getComputedStyle(document.querySelector('[data-widget]')!).getPropertyValue('--w-accent')).toBe('red')
  })
})
