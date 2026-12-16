import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import StackedPanels from '../../fixtures/StackedPanels.vue'
import TwoSides from '../../fixtures/TwoSides.vue'
import { mountInApp } from '../../mount'
import type { DockPanel, Docks } from '@/features/docks'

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

describe('Docks, the gap between two groups stacked on a side', () => {
  const groupsDrawn = () => [...document.querySelectorAll<HTMLElement>('.stacked-panels [data-slot="group"]')]
  const heights = () => groupsDrawn().map((group) => Math.round(group.getBoundingClientRect().height))
  /** Where gap `i`, the one above the `i`th group, ends, in px. */
  const gapAt = (i: number) => groupsDrawn()[i]!.getBoundingClientRect().top
  const split = (i: number) => groupsDrawn()[i]!.querySelector<HTMLElement>('[data-slot="split"]')!
  const pointer = (type: string, target: EventTarget, clientY: number) =>
    target.dispatchEvent(new PointerEvent(type, { clientX: 100, clientY, button: 0, bubbles: true, cancelable: true }))
  const stretching = (...ids: string[]): DockPanel[] => ids.map((id) => ({ id, label: id, side: 'start', open: true }))
  const fitting = (id: string): DockPanel => ({ id, label: id, side: 'start', open: true, fit: true })

  async function mountStacked(panels: DockPanel[], weights?: Record<string, number>) {
    const storageKey = `stacked-${Math.random()}`
    if (weights) localStorage.setItem(`${storageKey}:group-weights`, JSON.stringify(weights))
    const view = await mountInApp(() => h(StackedPanels, { storageKey, panels }))
    await expect.poll(() => groupsDrawn().length).toBe(panels.length)
    return { storageKey, view }
  }

  /** Drags gap `i` by each of `moves` in turn, in px from where it was pressed, expecting it under the pointer after each. */
  async function expectFollowed(i: number, moves: number[]) {
    const from = gapAt(i)
    pointer('pointerdown', split(i), from)
    for (const dy of moves) {
      pointer('pointermove', window, from + dy)
      await expect.poll(() => Math.abs(gapAt(i) - (from + dy))).toBeLessThan(1)
    }
    pointer('pointerup', window, from + moves.at(-1)!)
  }

  it('follows the pointer between two groups that stretch, from the first move', async () => {
    await mountStacked(stretching('notes', 'outline'))
    await expectFollowed(1, [1, 40, -60, 120, 0])
  })

  it('follows the pointer between two of three, the third keeping its height', async () => {
    await mountStacked(stretching('notes', 'outline', 'history'))
    await expectFollowed(2, [-1, -50, -20])
    const third = heights()[2]
    await expectFollowed(1, [1, 25, -40])
    expect(heights()[2]).toBe(third)
  })

  it('follows the pointer from what’s drawn when the weights remembered don’t match it', async () => {
    await mountStacked(stretching('notes', 'outline', 'history'), { notes: 6, outline: 0.1, history: 0.4 })
    await expectFollowed(1, [-1, -2, -30])
    await expectFollowed(2, [-1, -25, -10])
  })

  it('follows the pointer between a group that stretches and one that fits, which doesn’t jump as it’s pressed', async () => {
    await mountStacked([...stretching('notes'), fitting('outline')])
    const fitted = heights()[1]
    await expectFollowed(1, [0, -1, -70, 0])
    expect(Math.abs(heights()[1]! - fitted!)).toBeLessThanOrEqual(1)
  })

  it('keeps a group that fits in less than 7.5rem from being dragged smaller', async () => {
    await mountStacked([...stretching('notes'), fitting('outline')])
    const fitted = heights()[1]!
    expect(fitted).toBeLessThan(120)
    const from = gapAt(1)
    pointer('pointerdown', split(1), from)
    pointer('pointermove', window, from + 50)
    pointer('pointerup', window, from + 50)
    await expect.poll(() => Math.abs(gapAt(1) - from)).toBeLessThan(1)
  })

  it('stops each group at 7.5rem, however far it’s dragged', async () => {
    await mountStacked(stretching('notes', 'outline'))
    const from = gapAt(1)
    pointer('pointerdown', split(1), from)
    pointer('pointermove', window, from + 2000)
    await expect.poll(() => heights()[1]).toBe(120)
    pointer('pointermove', window, from - 2000)
    await expect.poll(() => heights()[0]).toBe(120)
    pointer('pointerup', window, from - 2000)
  })

  it('between two that fit, follows the pointer, is kept so, and fits them again when it’s double-clicked', async () => {
    const panels = [fitting('layers'), fitting('design')]
    const { storageKey, view } = await mountStacked(panels)
    const fitted = heights()
    await expectFollowed(1, [0, 1, 100])
    const dragged = heights()
    expect(dragged[0]).toBe(fitted[0]! + 100)
    await view.unmount()
    await mountInApp(() => h(StackedPanels, { storageKey, panels }))
    await expect.poll(heights).toEqual(dragged)
    split(1).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))
    await expect.poll(heights).toEqual(fitted)
  })
})
