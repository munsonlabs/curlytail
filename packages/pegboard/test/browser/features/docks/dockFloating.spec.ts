import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import { DockFloating, useDocks } from '@/features/docks'
import { mountInApp } from '../../mount'

function floatingBox() {
  const { left, top } = document.querySelector<HTMLElement>('[data-dock-floating="inspector"]')!.getBoundingClientRect()
  return [left, top].map(Math.round)
}

describe('DockFloating', () => {
  it('floats beside what it’s anchored to, follows it as it moves, and hides once there’s nothing to follow', async () => {
    const docks = useDocks({ panels: [{ id: 'inspector', label: 'Inspector', float: true, width: '10rem' }], storageKey: 'test-floating' })
    const panel = docks.panelList.value[0]
    const top = ref(100)
    const anchored = ref(true)
    await mountInApp(() => [
      h('div', { 'data-anchor': '', style: `position: fixed; top: ${top.value}px; left: 40px; width: 100px; height: 40px` }),
      h(DockFloating, { docks, panel, gap: 12, top: 0, anchor: () => (anchored.value ? document.querySelector('[data-anchor]') : null) }, () =>
        h('p', 'What’s in the inspector.'),
      ),
    ])
    await expect.element(page.getByText('What’s in the inspector.')).toBeVisible()
    expect(floatingBox()).toEqual([152, 100])

    top.value = 200
    await expect.poll(floatingBox).toEqual([152, 200])

    anchored.value = false
    await expect.element(page.getByText('What’s in the inspector.')).not.toBeVisible()
  })
})
