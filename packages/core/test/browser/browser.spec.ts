import { h } from 'vue'
import { render } from 'vitest-browser-vue'
import { describe, expect, it } from 'vite-plus/test'

// The setup's own canaries, not core's: when these fail, the browser runner is wrong, not core.
describe('core in a browser', () => {
  it('runs its browser specs in a real browser, not happy-dom', () => {
    expect(navigator.userAgent).not.toContain('HappyDOM')
  })

  it('draws a Vue component and lays it out', async () => {
    const screen = await render({ render: () => h('p', { style: 'width: 120px' }, 'Hello') })
    await expect.element(screen.getByText('Hello')).toBeVisible()
    expect(screen.container.querySelector('p')!.getBoundingClientRect().width).toBe(120)
  })
})
