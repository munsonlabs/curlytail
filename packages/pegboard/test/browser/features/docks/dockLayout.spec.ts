import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { render } from 'vitest-browser-vue'
import { h, ref } from 'vue'
import BaseApp from '@/components/base/BaseApp/BaseApp.vue'
import EditorDocks from '../../fixtures/EditorDocks.vue'
import { mountInApp } from '../../mount'
import type { Docks } from '@/features/docks'

afterEach(() => page.viewport(1280, 900))

async function mountEditorDocks(props: { slotted?: boolean } = {}) {
  const view = ref<{ docks: Docks }>()
  await mountInApp(() => h(EditorDocks, { ...props, ref: view }))
  return view
}
const side = (name: string) => document.querySelector<HTMLElement>(`.dock-layout-side[data-side="${name}"]`)

describe('DockLayout', () => {
  it('lays each side out under the top bar, clear of the edges, each panel drawn by its component', async () => {
    await mountEditorDocks()
    await expect.element(page.getByText('What’s in Layers.')).toBeVisible()
    await expect.element(page.getByText('What’s in Theme.')).toBeVisible()
    const start = side('start')!.getBoundingClientRect()
    const end = side('end')!.getBoundingClientRect()
    expect([start.left, start.top, start.bottom]).toEqual([12, 60, innerHeight - 12])
    expect([innerWidth - end.right, end.top]).toEqual([12, 60])
  })

  it('draws each panel as its slot says, given it', async () => {
    await mountEditorDocks({ slotted: true })
    await expect.element(page.getByText('Layers, as the slot draws it.')).toBeVisible()
    expect(page.getByText('What’s in Layers.').query()).toBeNull()
  })

  it('grows a side out of the button that opened it', async () => {
    // Drawn with Vue's own Transition, which a test's mount otherwise stands in for.
    await render({ render: () => h(BaseApp, null, () => h(EditorDocks)) }, { global: { stubs: { transition: false } } })
    await page.getByRole('button', { name: 'Layers', exact: true }).click()
    await expect.poll(() => side('start')).toBeNull()
    await page.getByRole('button', { name: 'Layers', exact: true }).click()
    await expect.poll(() => side('start')?.getAnimations().length).toBeGreaterThan(0)
  })

  it('shows the panels one at a time in a sheet on a phone, no side drawn', async () => {
    await page.viewport(390, 800)
    const view = await mountEditorDocks()
    view.value!.docks.showPanel('theme')
    await expect.element(page.getByRole('dialog', { name: 'Theme' })).toBeVisible()
    await expect.element(page.getByText('What’s in Theme.')).toBeVisible()
    expect(side('start')).toBeNull()
  })

  it('has a dragged panel follow the pointer as its icon and label', async () => {
    const view = await mountEditorDocks()
    view.value!.docks.panelDrag.value = { id: 'theme', x: 200, y: 300, zones: [], target: undefined }
    await expect.poll(() => document.querySelector('.dock-layout-ghost')?.textContent).toBe('Theme')
    const ghost = document.querySelector('.dock-layout-ghost')!
    expect(ghost.querySelector('.dock-layout-ghost-icon')).not.toBeNull()
    const { left, top } = ghost.getBoundingClientRect()
    expect([left, top]).toEqual([212, 312])
  })
})
