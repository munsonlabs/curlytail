import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import MaterialAppChrome from '@/features/devices/components/MaterialAppChrome/MaterialAppChrome.vue'
import { mountInApp } from '../../mount'

describe('MaterialAppChrome', () => {
  it('keeps its navigation bar at the bottom of the screen, however little the app draws', async () => {
    await mountInApp(() =>
      h('div', { 'data-testid': 'screen', style: 'display: flex; flex-direction: column; width: 360px; height: 640px' }, [
        h(MaterialAppChrome, null, () => h('p', 'A line')),
      ]),
    )
    await expect.element(page.getByText('A line')).toBeVisible()
    const screen = page.getByTestId('screen').element().getBoundingClientRect()
    const bar = page.getByTestId('screen').element().querySelector('[data-slot="bar"]')!.getBoundingClientRect()
    expect(bar.bottom).toBe(screen.bottom)
  })
})
