import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import TwoSides from '../../fixtures/TwoSides.vue'
import { mountInApp } from '../../mount'
import type { Docks } from '@/features/docks'

async function mountTwoSides() {
  const view = ref<{ docks: Docks }>()
  await mountInApp(() => h(TwoSides, { ref: view }))
  return view
}

describe('Docks, a panel dragged by its head', () => {
  it('becomes a tab of the group it’s dropped on, on the other side', async () => {
    const view = await mountTwoSides()
    await userEvent.dragAndDrop(page.getByText('Layers', { exact: true }), page.getByText('What’s in Theme.'), { steps: 20 })
    await expect.poll(() => view.value!.docks.groupsOn('end').map((group) => group.ids)).toEqual([['theme', 'layers']])
    expect(view.value!.docks.groupsOn('start')).toEqual([])
  })

  it('stays where it was when it’s let go over nowhere to land', async () => {
    const view = await mountTwoSides()
    await userEvent.dragAndDrop(page.getByText('Layers', { exact: true }), page.getByText('Words on the canvas'), { steps: 20 })
    expect(view.value!.docks.groupsOn('start').map((group) => group.ids)).toEqual([['layers']])
  })
})

describe('Docks, a side', () => {
  it('has an edge to resize it only while a panel is open on it', async () => {
    const view = await mountTwoSides()
    await expect.element(page.getByRole('separator', { name: 'Resize the left side' })).toBeInTheDocument()
    view.value!.docks.togglePanel('layers')
    await expect.element(page.getByRole('separator', { name: 'Resize the left side' })).not.toBeInTheDocument()
    await expect.element(page.getByRole('separator', { name: 'Resize the right side' })).toBeInTheDocument()
  })
})
