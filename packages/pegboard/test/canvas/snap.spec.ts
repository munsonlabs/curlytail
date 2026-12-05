import { describe, expect, it } from 'vite-plus/test'
import { snap, snapRect } from '@/utils/snap'

describe('snap', () => {
  it('pulls a value onto the nearest target within the threshold, and leaves it be otherwise', () => {
    expect(snap(103, [0, 100, 105], 4)).toBe(105)
    expect(snap(98, [0, 100], 4)).toBe(100)
    expect(snap(90, [0, 100], 4)).toBe(90)
  })
})

describe('snapRect', () => {
  const box = { x: 0, y: 0, width: 100, height: 50 }

  it('pulls an edge onto a guide, and draws the guide’s whole length', () => {
    const snapped = snapRect({ ...box, x: 197, y: 300 }, { guides: [{ axis: 'x', at: 300 }], threshold: 5 })
    expect(snapped).toEqual({ x: 200, y: 300, lines: [{ axis: 'x', at: 300 }] })
  })

  it('pulls its centre onto another rect’s centre, and draws from one to the other', () => {
    const other = { x: 400, y: 0, width: 60, height: 60 }
    const snapped = snapRect({ ...box, x: 0, y: 7 }, { rects: [other], threshold: 4 })
    expect(snapped.y).toBe(5)
    expect(snapped.lines).toEqual([{ axis: 'y', at: 30, from: 0, to: 460 }])
  })

  it('takes the nearest of several, on each axis apart', () => {
    const snapped = snapRect(
      { ...box, x: 102, y: 49 },
      {
        guides: [
          { axis: 'x', at: 99 },
          { axis: 'x', at: 101 },
          { axis: 'y', at: 100 },
        ],
        threshold: 3,
      },
    )
    expect(snapped).toMatchObject({ x: 101, y: 50 })
  })

  it('stays where it is with nothing near', () => {
    expect(snapRect({ ...box, x: 10, y: 10 }, { guides: [{ axis: 'x', at: 500 }], threshold: 4 })).toEqual({ x: 10, y: 10, lines: [] })
  })
})
