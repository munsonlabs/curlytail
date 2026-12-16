import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h } from 'vue'
import BaseSplitPanes from '@/components/base/BaseSplitPanes/BaseSplitPanes.vue'
import { mountInApp } from '../mount'

const KEY = 'pegboard-test:split'
const panes = [
  { id: 'layers', label: 'Layers', size: 30, minSize: 20, collapsible: true, collapsedSize: 5 },
  { id: 'canvas', label: 'Canvas', size: 70 },
]

function mountSplit(props: Record<string, unknown> = {}) {
  return mountInApp(() =>
    h('div', { style: 'width: 600px; height: 300px' }, [
      h(
        BaseSplitPanes,
        { panes, ...props },
        {
          layers: ({ collapsed, collapse, expand }: { collapsed: boolean; collapse: () => void; expand: () => void }) =>
            h('button', { onClick: () => (collapsed ? expand() : collapse()) }, collapsed ? 'Show' : 'Hide'),
          canvas: () => h('p', 'The canvas'),
        },
      ),
    ]),
  )
}

const handle = () => page.getByRole('separator', { name: 'Resize Layers' })
const layersWidth = () => document.querySelector<HTMLElement>('[data-slot="pane"]')!.getBoundingClientRect().width

afterEach(() => {
  localStorage.removeItem(KEY)
  return page.viewport(1280, 900)
})

describe('BaseSplitPanes', () => {
  it('starts each pane at its size, and moves the handle with the arrows, and folds a collapsible pane taken below its least size', async () => {
    await mountSplit()
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '30')
    handle().element().focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(Number(handle().element().getAttribute('aria-valuenow'))).toBeGreaterThan(30)
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '5')
  })

  it('folds a collapsible pane and opens it again from its slot', async () => {
    await mountSplit()
    await page.getByRole('button', { name: 'Hide' }).click()
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '5')
    await page.getByRole('button', { name: 'Show' }).click()
    await expect.element(handle()).toHaveAttribute('aria-valuenow', '30')
  })

  it('keeps its sizes under its key, and starts from them next time', async () => {
    const first = await mountSplit({ storageKey: KEY })
    await expect.element(handle()).toBeInTheDocument()
    handle().element().focus()
    await userEvent.keyboard('{ArrowRight}')
    const keptSizes = () => JSON.parse(localStorage.getItem(KEY) ?? '[]')
    await expect.poll(() => keptSizes()[0]).toBeGreaterThan(30)
    const [layersSize] = keptSizes()
    await first.unmount()
    await mountSplit({ storageKey: KEY })
    await expect.element(handle()).toHaveAttribute('aria-valuenow', String(layersSize))
  })

  it('stacks on a phone', async () => {
    await page.viewport(390, 844)
    await mountSplit()
    await expect.element(handle()).toHaveAttribute('data-orientation', 'vertical')
    expect(layersWidth()).toBeCloseTo(600, -1)
  })
})
