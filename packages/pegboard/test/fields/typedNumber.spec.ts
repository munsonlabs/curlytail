import { describe, expect, it } from 'vite-plus/test'
import { clampNumber, formatNumber, readNumber, readTyped } from '@/utils/typedNumber'

describe('a number and its unit', () => {
  it('reads a value’s number and unit, a bare number in the first unit', () => {
    expect(readNumber('12px', ['px', 'rem'])).toEqual({ number: 12, unit: 'px' })
    expect(readNumber('-1.5rem', ['px', 'rem'])).toEqual({ number: -1.5, unit: 'rem' })
    expect(readNumber(4, ['px'])).toEqual({ number: 4, unit: 'px' })
    expect(readNumber('0', ['%'])).toEqual({ number: 0, unit: '%' })
    expect(readNumber(3)).toEqual({ number: 3, unit: '' })
  })

  it('reads nothing from what isn’t a number', () => {
    expect(readNumber('')).toBeUndefined()
    expect(readNumber('auto')).toBeUndefined()
    expect(readNumber('var(--gap)')).toBeUndefined()
    expect(readNumber(Number.NaN)).toBeUndefined()
  })

  it('reads what’s typed, keeping a unit it allows and taking the field’s otherwise', () => {
    const field = { units: ['px', 'rem', '%'], unit: 'rem' }
    expect(readTyped('12px', field)).toEqual({ number: 12, unit: 'px' })
    expect(readTyped('50%', field)).toEqual({ number: 50, unit: '%' })
    expect(readTyped('2', field)).toEqual({ number: 2, unit: 'rem' })
    expect(readTyped('2em', field)).toBeUndefined()
    expect(readTyped('2px')).toBeUndefined()
    expect(readTyped('2')).toEqual({ number: 2, unit: '' })
  })

  it('works out a sum typed in, without eval', () => {
    expect(readTyped('12+4', { units: ['px'] })).toEqual({ number: 16, unit: 'px' })
    expect(readTyped('(10px - 2) * 3', { units: ['px'] })).toEqual({ number: 24, unit: 'px' })
    expect(readTyped('-3 + 1')).toEqual({ number: -2, unit: '' })
    expect(readTyped('10 / 4')).toEqual({ number: 2.5, unit: '' })
  })

  it('reads nothing from a sum that isn’t one, mixes units, or divides by nothing', () => {
    expect(readTyped('12 +')).toBeUndefined()
    expect(readTyped('(1 + 2')).toBeUndefined()
    expect(readTyped('1px + 1rem', { units: ['px', 'rem'] })).toBeUndefined()
    expect(readTyped('1 / 0')).toBeUndefined()
    expect(readTyped('alert(1)')).toBeUndefined()
    expect(readTyped('')).toBeUndefined()
  })

  it('keeps a number within its limits, rid of floating-point dust', () => {
    expect(clampNumber(0.1 + 0.2)).toBe(0.3)
    expect(clampNumber(-4, { min: 0 })).toBe(0)
    expect(clampNumber(120, { max: 100 })).toBe(100)
  })

  it('writes a number with its unit as one string, and without as a number', () => {
    expect(formatNumber({ number: 12, unit: 'px' })).toBe('12px')
    expect(formatNumber({ number: 1.5, unit: '' })).toBe(1.5)
  })
})
