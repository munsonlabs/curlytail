import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { documentHistory } from '@/features/json/scripts/documentHistory'

afterEach(() => vi.useRealTimers())

describe('documentHistory', () => {
  it('undoes and redoes in order, and a new change clears what could be redone', () => {
    const history = documentHistory()
    history.record({ v: 1 })
    history.record({ v: 2 })
    expect(history.undo({ v: 3 })?.document).toEqual({ v: 2 })
    expect(history.undo({ v: 2 })?.document).toEqual({ v: 1 })
    expect(history.undo({ v: 1 })).toBeUndefined()
    expect(history.redo({ v: 1 })?.document).toEqual({ v: 2 })
    history.record({ v: 2 })
    expect(history.canRedo.value).toBe(false)
  })

  it('records a burst of typing once, until it settles', () => {
    vi.useFakeTimers()
    const history = documentHistory()
    history.record({ v: 'a' }, { burst: true })
    vi.advanceTimersByTime(300)
    history.record({ v: 'ab' }, { burst: true })
    vi.advanceTimersByTime(300)
    history.record({ v: 'abc' }, { burst: true })
    expect(history.undo({ v: 'abcd' })?.document).toEqual({ v: 'a' })
    expect(history.canUndo.value).toBe(false)
    vi.advanceTimersByTime(1000)
    history.record({ v: 'x' }, { burst: true })
    expect(history.canUndo.value).toBe(true)
  })

  it('keeps the last hundred steps', () => {
    const history = documentHistory<{ v: number }>()
    for (let v = 1; v <= 101; v++) history.record({ v })
    const undone = Array.from({ length: 101 }, () => history.undo({ v: 0 })?.document.v)
    expect([undone[0], undone[99], undone[100]]).toEqual([101, 2, undefined])
  })

  it('keeps a copy, so a later change to the value is not undone into', () => {
    const history = documentHistory()
    const value = { v: 1 }
    history.record(value)
    value.v = 99
    expect(history.undo({ v: 2 })?.document).toEqual({ v: 1 })
  })
})
