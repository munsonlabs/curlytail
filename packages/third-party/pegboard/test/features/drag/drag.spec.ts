import { describe, expect, it, vi } from 'vite-plus/test'
import { combine, draggables, pointerDrag } from '@/features/drag'

// happy-dom's MouseEvent stands in for a PointerEvent: it carries all `pointerDrag` reads.
const pointer = (type: string, x: number, y: number) => new MouseEvent(type, { clientX: x, clientY: y }) as PointerEvent

describe('pointerDrag', () => {
  it('reports how far the press has come as it moves, then once when it’s let go, and stops listening', () => {
    const move = vi.fn()
    const end = vi.fn()
    pointerDrag(pointer('pointerdown', 10, 10), { move, end })
    window.dispatchEvent(pointer('pointermove', 15, 30))
    window.dispatchEvent(pointer('pointerup', 20, 40))
    window.dispatchEvent(pointer('pointermove', 99, 99))
    expect(move.mock.calls.map(([, delta]) => delta)).toEqual([{ dx: 5, dy: 20 }])
    expect(end.mock.calls[0][1]).toEqual({ dx: 10, dy: 30 })
  })

  it('selects no text while the press is held, and lets it again once it’s let go', () => {
    const selecting = () => {
      const event = new Event('selectstart', { cancelable: true })
      document.dispatchEvent(event)
      return !event.defaultPrevented
    }
    pointerDrag(pointer('pointerdown', 0, 0), {})
    expect(selecting()).toBe(false)
    window.dispatchEvent(pointer('pointerup', 0, 0))
    expect(selecting()).toBe(true)
  })
})

describe('draggables', () => {
  it('registers what matches as it comes and goes, and quiets the images inside, until stopped', async () => {
    const root = document.createElement('div')
    root.innerHTML = '<p data-item="a"><img src="x.png"></p><p>not one</p>'
    document.body.append(root)
    const options = vi.fn(() => ({ item: () => ({ id: 'a' }) }))
    const stop = draggables(root, '[data-item]', options)
    expect(options).toHaveBeenCalledTimes(1)
    expect(root.querySelector('img')!.getAttribute('draggable')).toBe('false')

    root.insertAdjacentHTML('beforeend', '<p data-item="b"></p>')
    await vi.waitFor(() => expect(options).toHaveBeenCalledTimes(2))

    stop()
    expect(root.querySelector('img')!.hasAttribute('draggable')).toBe(false)
    root.remove()
  })
})

it('combines stops into one', () => {
  const a = vi.fn()
  const b = vi.fn()
  combine(a, b)()
  expect(a).toHaveBeenCalled()
  expect(b).toHaveBeenCalled()
})
