import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { CanvasHint } from '@/index'
import { mountInApp } from '../mount'

afterEach(() => page.viewport(1280, 900))

const LONG = 'At 390px edits go to Compact, and Wide draws too, inside the card: Headline, Byline and Picture.'

describe('CanvasHint', () => {
  it('stays on one line, centred, where there’s room', async () => {
    await mountInApp(() =>
      h('div', { style: 'position: relative; width: 100vw; height: 300px' }, [h(CanvasHint, null, () => 'Edits go to the base.')]),
    )
    const hint = page.getByRole('status').element()
    await expect.poll(() => hint.getBoundingClientRect().height).toBeLessThan(40)
    const { left, right } = hint.getBoundingClientRect()
    expect(Math.abs(left + right - window.innerWidth)).toBeLessThan(2)
  })

  it('wraps within a phone’s screen rather than running off it', async () => {
    await page.viewport(390, 800)
    await mountInApp(() => h('div', { style: 'position: relative; width: 100vw; height: 300px' }, [h(CanvasHint, { tone: 'warning' }, () => LONG)]))
    const hint = page.getByRole('status').element()
    await expect.poll(() => hint.getBoundingClientRect().right).toBeLessThanOrEqual(390)
    expect(hint.getBoundingClientRect().left).toBeGreaterThanOrEqual(0)
  })
})
