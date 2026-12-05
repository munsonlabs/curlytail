import { describe, expect, it } from 'vite-plus/test'
import { guidesAfterDrag, rulerTicks, tickStep } from '@/components/canvas/CanvasRulers/scripts/rulers'
import type { Guide } from '@/types/canvas'

describe('tickStep', () => {
  it('labels every 1, 2 or 5 times a power of ten that leaves room between labels at the zoom', () => {
    expect(tickStep(1)).toEqual({ step: 50, minor: 10 })
    expect(tickStep(0.25)).toEqual({ step: 200, minor: 50 })
    expect(tickStep(3)).toEqual({ step: 20, minor: 5 })
  })
})

describe('rulerTicks', () => {
  it('places the ticks in view, in the canvas’s units, from where its 0 is', () => {
    const ticks = rulerTicks({ origin: 20, scale: 1, length: 130 })
    expect(ticks.filter((tick) => tick.major).map(({ at, value }) => ({ at, value }))).toEqual([
      { at: 20, value: 0 },
      { at: 70, value: 50 },
      { at: 120, value: 100 },
    ])
    expect(ticks[0]).toEqual({ at: 0, value: -20, major: false })
  })
  it('follows the zoom', () => {
    const ticks = rulerTicks({ origin: 0, scale: 2, length: 100 })
    expect(ticks.filter((tick) => tick.major).map(({ at, value }) => ({ at, value }))).toEqual([
      { at: 0, value: 0 },
      { at: 100, value: 50 },
    ])
  })
})

describe('guidesAfterDrag', () => {
  const guides: Guide[] = [{ axis: 'x', at: 10 }]
  it('adds a guide dragged out of a ruler, and nothing for one let go on it', () => {
    expect(guidesAfterDrag(guides, { axis: 'y', at: 40, onRuler: false })).toEqual([...guides, { axis: 'y', at: 40 }])
    expect(guidesAfterDrag(guides, { axis: 'y', at: -3, onRuler: true })).toBe(guides)
  })
  it('moves a guide dragged, and takes one dragged back onto its ruler away', () => {
    expect(guidesAfterDrag(guides, { index: 0, axis: 'x', at: 30, onRuler: false })).toEqual([{ axis: 'x', at: 30 }])
    expect(guidesAfterDrag(guides, { index: 0, axis: 'x', at: 0, onRuler: true })).toEqual([])
  })
})
