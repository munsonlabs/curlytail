import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { render } from 'vitest-browser-vue'
import { h, ref } from 'vue'
import BaseApp from '@/components/base/BaseApp/BaseApp.vue'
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

  it('floats beside what it’s anchored to in a contained app away from the page’s corner', async () => {
    const docks = useDocks({ panels: [{ id: 'inspector', label: 'Inspector', float: true, width: '10rem' }], storageKey: 'test-floating' })
    const panel = docks.panelList.value[0]
    const box = Object.assign(document.createElement('div'), { style: 'margin: 3rem 0 0 5rem; width: 40rem; height: 20rem' })
    document.body.append(box)
    await render(
      {
        render: () =>
          h(BaseApp, { contained: true }, () => [
            h('div', { 'data-anchor': '', style: 'margin: 100px 0 0 40px; width: 100px; height: 40px' }),
            h(DockFloating, { docks, panel, gap: 12, top: 0, anchor: () => document.querySelector('[data-anchor]') }, () =>
              h('p', 'What’s in the inspector.'),
            ),
          ]),
      },
      { container: box },
    )
    await expect.element(page.getByText('What’s in the inspector.')).toBeVisible()
    const anchor = document.querySelector('[data-anchor]')!.getBoundingClientRect()
    expect(floatingBox()).toEqual([anchor.right + 12, anchor.top].map(Math.round))
    box.remove()
  })
})
