import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { HOLD_FOR, lift, whenHeld } from '@/features/drag'

const finger = (type: string, x: number, y: number) => new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' })

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('whenHeld', () => {
  it('lifts once a finger has held still for a moment, trembling a little', () => {
    const lifted = vi.fn()
    whenHeld(finger('pointerdown', 10, 10), lifted)
    window.dispatchEvent(finger('pointermove', 14, 13))
    vi.advanceTimersByTime(HOLD_FOR - 1)
    expect(lifted).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(lifted).toHaveBeenCalledOnce()
  })

  it('never lifts when the finger moves first, as a scroll does, or is let go', () => {
    const lifted = vi.fn()
    whenHeld(finger('pointerdown', 10, 10), lifted)
    window.dispatchEvent(finger('pointermove', 10, 30))
    whenHeld(finger('pointerdown', 10, 10), lifted)
    window.dispatchEvent(finger('pointerup', 10, 10))
    const stop = whenHeld(finger('pointerdown', 10, 10), lifted)
    stop()
    vi.advanceTimersByTime(HOLD_FOR * 2)
    expect(lifted).not.toHaveBeenCalled()
  })
})

describe('lift', () => {
  it('draws the element lifted and keeps a finger from scrolling, until it’s set down', () => {
    const card = document.createElement('div')
    const scrolls = () => {
      const move = new Event('touchmove', { cancelable: true })
      window.dispatchEvent(move)
      return !move.defaultPrevented
    }
    const setDown = lift(card)
    expect(card.hasAttribute('data-drag-lifted')).toBe(true)
    expect(scrolls()).toBe(false)
    setDown()
    expect(card.hasAttribute('data-drag-lifted')).toBe(false)
    expect(scrolls()).toBe(true)
  })
})
