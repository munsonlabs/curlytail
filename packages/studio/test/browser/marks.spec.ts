import { describe, expect, it } from 'vite-plus/test'
import { createApp, h } from 'vue'
import { render } from 'vitest-browser-vue'
import { BaseApp } from '@curlytail/pegboard'
import { svgMark } from '../../src/components/svgMark'

const inApp = (draw: () => unknown) => render({ render: () => h(BaseApp, null, draw) })

describe('a mark pasted as an SVG', () => {
  it('draws a pasted mark cleaned of anything that could run', async () => {
    const Mark = svgMark('<svg viewBox="0 0 1 1" onload="alert(1)"><script>alert(2)</script><path d="M0 0h1v1z"/></svg>')
    const { container } = await inApp(() => h(Mark))
    await expect.poll(() => container.querySelector('path')).not.toBeNull()
    expect(container.innerHTML).not.toMatch(/onload|<script/)
  })

  it.each([
    ['a square mark', '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>', 44],
    ['a wide mark', '<svg viewBox="0 0 48 24"><rect width="48" height="24"/></svg>', 22],
    ['a mark sized by its width and height alone', '<svg width="30" height="10"><rect width="30" height="10"/></svg>', 44 / 3],
  ])('keeps %s its room while it’s cleaned, as tall as it’s drawn', async (_, svg, height) => {
    const container = document.body.appendChild(document.createElement('div'))
    container.style.width = '44px'
    // Mounted at once, as `render` waits a tick, by when DOMPurify may have cleaned it.
    const app = createApp({ render: () => h(svgMark(svg)) })
    app.mount(container)
    const mark = () => container.querySelector('.app-svg-mark')!.getBoundingClientRect()
    expect(container.querySelector('svg')).toBeNull()
    const before = { width: mark().width, height: mark().height }
    await expect.poll(() => container.querySelector('svg')).not.toBeNull()
    expect({ width: mark().width, height: mark().height }).toEqual(before)
    expect(before).toEqual({ width: 44, height: expect.closeTo(height, 1) })
    app.unmount()
    container.remove()
  })
})
