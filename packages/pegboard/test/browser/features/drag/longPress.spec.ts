import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import { dragSource } from '@/features/drag'
import TwoSides from '../../fixtures/TwoSides.vue'
import { mountInApp } from '../../mount'
import type { Docks } from '@/features/docks'

const stops: (() => void)[] = []
afterEach(() => {
  vi.useRealTimers()
  stops.splice(0).forEach((stop) => stop())
})
/** The hold's own clock, so a busy machine can't make a moment longer than the test says. */
const holdClock = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

function pointer(type: string, element: Element, { dx = 0, dy = 0, pointerType = 'touch' } = {}) {
  const { left, top } = element.getBoundingClientRect()
  return new PointerEvent(type, { bubbles: true, clientX: left + 10 + dx, clientY: top + 10 + dy, pointerId: 1, pointerType, isPrimary: true })
}

/** Whether the browser would start dragging `element` now: its `dragstart` isn't cancelled. */
function dragStarts(element: Element) {
  const start = new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: new DataTransfer() })
  element.dispatchEvent(start)
  element.dispatchEvent(new DragEvent('dragend', { bubbles: true }))
  return !start.defaultPrevented
}

function mountCard() {
  const card = document.createElement('div')
  card.textContent = 'A card'
  card.style.cssText = 'width: 10rem; padding: 1rem'
  document.body.append(card)
  stops.push(dragSource(card, { item: () => ({ id: 'card' }) }), () => card.remove())
  return card
}

describe('A drag, by a finger', () => {
  it('lifts what a finger holds still for a moment, and lets it drag', async () => {
    const card = mountCard()
    holdClock()
    card.dispatchEvent(pointer('pointerdown', card))
    vi.advanceTimersByTime(250)
    expect(card.hasAttribute('data-drag-lifted')).toBe(false)
    vi.advanceTimersByTime(250)
    expect(card.hasAttribute('data-drag-lifted')).toBe(true)
    expect(dragStarts(card)).toBe(true)
    expect(card.hasAttribute('data-drag-lifted')).toBe(false)
  })

  it('doesn’t drag what a finger moved over first, which is a scroll, nor what it let go of too soon', async () => {
    const card = mountCard()
    holdClock()
    card.dispatchEvent(pointer('pointerdown', card))
    window.dispatchEvent(pointer('pointermove', card, { dy: 20 }))
    vi.advanceTimersByTime(500)
    expect(card.hasAttribute('data-drag-lifted')).toBe(false)
    expect(dragStarts(card)).toBe(false)

    card.dispatchEvent(pointer('pointerdown', card))
    vi.advanceTimersByTime(100)
    window.dispatchEvent(pointer('pointerup', card))
    vi.advanceTimersByTime(400)
    expect(dragStarts(card)).toBe(false)
  })

  it('sets down what a finger lifted once it lets go, listening for that only while it’s pressed', () => {
    const listening = vi.spyOn(window, 'addEventListener')
    const card = mountCard()
    expect(listening.mock.calls.map(([type]) => type)).not.toContain('pointerup')
    holdClock()
    card.dispatchEvent(pointer('pointerdown', card))
    vi.advanceTimersByTime(400)
    expect(card.hasAttribute('data-drag-lifted')).toBe(true)
    window.dispatchEvent(pointer('pointerup', card))
    expect(card.hasAttribute('data-drag-lifted')).toBe(false)
    listening.mockRestore()
  })

  it('leaves a mouse dragging at once, as it always has', () => {
    const card = mountCard()
    card.dispatchEvent(pointer('pointerdown', card, { pointerType: 'mouse' }))
    expect(dragStarts(card)).toBe(true)
  })

  it('moves a docked panel held by its head, then dragged', async () => {
    const view = ref<{ docks: Docks }>()
    await mountInApp(() => h(TwoSides, { ref: view }))
    await expect.element(page.getByText('What’s in Theme.')).toBeVisible()
    const head = page.getByText('Layers', { exact: true }).element()
    const target = page.getByText('What’s in Theme.').element()
    const to = target.getBoundingClientRect()
    holdClock()
    head.dispatchEvent(pointer('pointerdown', head))
    vi.advanceTimersByTime(400)
    expect(head.closest('[data-drag-lifted]')).not.toBeNull()
    for (let step = 1; step <= 10; step++) {
      const { left, top } = head.getBoundingClientRect()
      window.dispatchEvent(pointer('pointermove', head, { dx: ((to.left - left) * step) / 10, dy: ((to.top - top) * step) / 10 }))
    }
    window.dispatchEvent(pointer('pointerup', target))
    await expect.poll(() => view.value!.docks.groupsOn('end').map((group) => group.ids)).toEqual([['theme', 'layers']])
    expect(document.querySelector('[data-drag-lifted]')).toBeNull()
  })
})
