import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { followSwipe, gestureAxis, keepsItsOwnSwipe, panelAlong, swipeStep } from '@/features/docks/components/DockSheet/scripts/sheetSwipe'

afterEach(() => (document.body.innerHTML = ''))

describe('A swipe across the docks’ sheet', () => {
  it('is decided sideways or upright once the finger has come far enough, a diagonal being the drawer’s', () => {
    expect(gestureAxis(4, 2)).toBeUndefined()
    expect(gestureAxis(-30, 5)).toBe('sideways')
    expect(gestureAxis(3, 20)).toBe('upright')
    expect(gestureAxis(20, 18)).toBe('upright')
  })

  it('goes to the next panel swiped left, the one before swiped right, and nowhere when short or upright', () => {
    expect(swipeStep(-80, 10)).toBe(1)
    expect(swipeStep(80, -4)).toBe(-1)
    expect(swipeStep(-20, 0)).toBe(0)
    expect(swipeStep(-80, 70)).toBe(0)
  })

  it('finds the panel along from one, in the order given, and none past either end', () => {
    const panels = [{ id: 'layers' }, { id: 'theme' }, { id: 'json' }]
    expect(panelAlong(panels, 'theme', 1)).toBe('json')
    expect(panelAlong(panels, 'theme', -1)).toBe('layers')
    expect(panelAlong(panels, 'json', 1)).toBeUndefined()
    expect(panelAlong(panels, 'gone', 1)).toBeUndefined()
  })

  it('leaves a gesture on a field or a slider to it', () => {
    document.body.innerHTML = '<section><label><input></label><div role="slider"></div><p>Words</p></section>'
    const sheet = document.querySelector('section')!
    expect(keepsItsOwnSwipe(document.querySelector('input')!, sheet)).toBe(true)
    expect(keepsItsOwnSwipe(document.querySelector('[role="slider"]')!, sheet)).toBe(true)
    expect(keepsItsOwnSwipe(document.querySelector('p')!, sheet)).toBe(false)
  })

  it('follows a finger to the end, and moves only when it went sideways far enough', () => {
    document.body.innerHTML = '<section><p>Words</p></section>'
    const sheet = document.querySelector('section')!
    const words = document.querySelector('p')
    const finger = (type: string, x: number, y: number) =>
      new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerType: 'touch', isPrimary: true })
    const go = vi.fn()
    const press = (x: number, y: number) => {
      const event = finger('pointerdown', x, y)
      Object.defineProperty(event, 'target', { value: words })
      Object.defineProperty(event, 'currentTarget', { value: sheet })
      followSwipe(event, go)
    }

    press(200, 300)
    window.dispatchEvent(finger('pointermove', 180, 302))
    window.dispatchEvent(finger('pointerup', 120, 305))
    expect(go).toHaveBeenLastCalledWith(1)

    press(200, 300)
    window.dispatchEvent(finger('pointermove', 202, 280))
    window.dispatchEvent(finger('pointerup', 260, 260))
    expect(go).toHaveBeenCalledTimes(1)
  })
})
