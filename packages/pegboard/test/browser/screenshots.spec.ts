import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h, type Component } from 'vue'
import { addLucideIcons } from '@/index'
import { ENTRIES } from '../../playground/lib/catalogue'
import { PLAYGROUND_ICONS } from '../../playground/lib/playgroundIcons'
import { pageCameToRest } from './animations'
import { mountInApp } from './mount'

// Every part's demo; a card's preview is a smaller copy of one.
const DEMOS = import.meta.glob<Component>(['../../playground/demos/**/*.vue', '!../../playground/demos/**/*Preview.vue'], {
  import: 'default',
})

// Those the playground draws across its whole frame, edge to edge, as they're drawn here: in a box the page's size.
const FULL = new Set(ENTRIES.filter((entry) => entry.full).map((entry) => entry.file.split('/').at(-1)))
const FRAME_STYLE = { display: 'flex', width: '100vw', height: '100vh' }

const SCHEMES = ['light', 'dark'] as const
const WIDTH = 1280
const HEIGHT = 900
// The tallest page the test runner's window holds unscaled (its viewport, in vite.config.ts).
const TALLEST = 3000

// The demos that say when something happened are drawn on the same day, every run, with the icons the playground adds.
beforeAll(() => {
  addLucideIcons(PLAYGROUND_ICONS)
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-06-15T10:00:00'))
})
afterAll(() => vi.useRealTimers())
afterEach(() => page.viewport(WIDTH, HEIGHT))

/** Draws the page in `scheme`, as `usePageScheme` does, on its surface: after the demo, which may set its own. */
function drawIn(scheme: (typeof SCHEMES)[number]) {
  document.documentElement.classList.toggle('dark', scheme === 'dark')
  document.body.style.background = 'var(--editor-surface)'
}

/** Makes the page as tall as the demo, so the whole of it is in the picture. */
async function fitHeightTo(demo: Element) {
  await page.viewport(WIDTH, Math.min(TALLEST, Math.max(HEIGHT, Math.ceil(demo.scrollHeight))))
  await pageCameToRest()
}

describe('Every demo, as it looks', () => {
  for (const [path, loadDemo] of Object.entries(DEMOS)) {
    const name = path.split('/').at(-1)!.replace('.vue', '')
    for (const scheme of SCHEMES) {
      it(`${name}, ${scheme}`, async () => {
        await page.viewport(WIDTH, HEIGHT)
        const Demo = await loadDemo()
        const { container } = await mountInApp(() => (FULL.has(name) ? h('div', { style: FRAME_STYLE }, h(Demo)) : h(Demo)))
        drawIn(scheme)
        await pageCameToRest()
        await document.fonts.ready
        await fitHeightTo(container)
        await expect.element(page.elementLocator(container)).toMatchScreenshot(`${name}-${scheme}`)
      })
    }
  }
})
