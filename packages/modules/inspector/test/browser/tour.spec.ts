import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { mountInspector } from './mountInspector'

const title = () => document.querySelector('.tour-card [data-slot="title"], .tour-card h2, .tour-card strong')?.textContent?.trim()

describe('The tour with the inspector, in a browser', () => {
  it('shows editing on the canvas, Layers and Select or Try among the studio’s steps, the Panels menu after how it’s drawn', async () => {
    await mountInspector()
    await page.getByRole('button', { name: 'More' }).click()
    await page.getByRole('menuitem', { name: 'Take the tour' }).click()
    const seen: string[] = []
    for (let step = 0; step < 14; step++) {
      await expect.poll(() => title()).toBeTruthy()
      const now = title()!
      if (seen.at(-1) !== now) seen.push(now)
      const next = page.getByRole('button', { name: /^(Next|Start editing)$/ })
      if (now === 'That’s the editor') break
      await next.click()
      await expect.poll(() => title()).not.toBe(now)
    }
    expect(seen).toEqual([
      'Welcome to the editor',
      'Your widget, live',
      'Click anything to edit it',
      'Drag to move',
      'Layers',
      'Select, or try it',
      'Which widget',
      'Width, light and dark',
      'How it’s drawn',
      'Panels',
      'Always valid',
      'Everything from the keyboard',
      'That’s the editor',
    ])
  })
})
