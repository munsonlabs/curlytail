import { describe, expect, it } from 'vite-plus/test'
import { niceTicks } from '@/utils/niceTicks'

describe('niceTicks', () => {
  it('covers the range in round steps', () => {
    expect(niceTicks(0, 87)).toEqual([0, 20, 40, 60, 80, 100])
    expect(niceTicks(0, 1000)).toEqual([0, 200, 400, 600, 800, 1000])
    expect(niceTicks(12, 47)).toEqual([10, 20, 30, 40, 50])
  })

  it('reaches below zero, and keeps zero itself', () => {
    expect(niceTicks(-35, 60)).toEqual([-40, -20, 0, 20, 40, 60])
    expect(Object.is(niceTicks(-1, 1)[2], 0)).toBe(true)
  })

  it('writes fractions without a float’s noise', () => {
    expect(niceTicks(0, 0.7)).toEqual([0, 0.2, 0.4, 0.6, 0.8])
    expect(niceTicks(0.1, 0.35, 6)).toEqual([0.1, 0.15, 0.2, 0.25, 0.3, 0.35])
  })

  it('takes the ends either way round, and widens a single value', () => {
    expect(niceTicks(100, 0)).toEqual(niceTicks(0, 100))
    expect(niceTicks(0, 0)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1])
    expect(niceTicks(5, 5)).toEqual([5, 6, 7, 8, 9, 10])
  })

  it('counts in whole numbers when asked', () => {
    expect(niceTicks(0, 2)).toEqual([0, 0.5, 1, 1.5, 2])
    expect(niceTicks(0, 2, 5, true)).toEqual([0, 1, 2])
    expect(niceTicks(0, 10, 4, true)).toEqual([0, 5, 10])
    expect(niceTicks(0, 1000, 5, true)).toEqual(niceTicks(0, 1000))
  })

  it('asks for more ticks, and gets finer steps', () => {
    expect(niceTicks(0, 100, 11)).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100])
  })

  it('throws on a number that isn’t finite', () => {
    expect(() => niceTicks(0, Number.NaN)).toThrow('[pegboard]')
  })
})
