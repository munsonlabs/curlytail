import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import { dropZone } from '@/features/drag'
import InsertPanel from '@/features/drag/components/InsertPanel/InsertPanel.vue'
import { mountInApp } from '../../mount'

const GROUPS = [
  {
    label: 'Layout',
    items: [
      { label: 'Stack', icon: 'i-lucide-rows-3', drag: { block: 'Stack' } },
      { label: 'Grid', icon: 'i-lucide-grid-2x2' },
    ],
  },
]

describe('InsertPanel', () => {
  it('inserts an item clicked or chosen with the keys', async () => {
    const insert = vi.fn()
    await mountInApp(() => h(InsertPanel, { groups: GROUPS, onInsert: insert }))
    await page.getByRole('button', { name: 'Grid' }).click()
    expect(insert.mock.calls[0][0].label).toBe('Grid')
    page.getByRole('button', { name: 'Stack' }).element().focus()
    await userEvent.keyboard('{Enter}')
    expect(insert.mock.calls[1][0].label).toBe('Stack')
  })

  it('drags out an item with something to carry, onto a drop zone that takes it', async () => {
    const dropped = vi.fn()
    const canvas = ref()
    await mountInApp(() => [h(InsertPanel, { groups: GROUPS }), h('div', { ref: canvas, style: 'height: 10rem', 'data-testid': 'canvas' })])
    await expect.element(page.getByTestId('canvas')).toBeInTheDocument()
    const stop = dropZone(canvas.value, { accepts: (item) => !!item.block, drop: ({ item }) => dropped(item) })
    await userEvent.dragAndDrop(page.getByRole('button', { name: 'Stack' }), page.getByTestId('canvas'), { steps: 10 })
    await expect.poll(() => dropped.mock.calls[0]?.[0]).toEqual({ block: 'Stack' })
    stop()
  })
})
